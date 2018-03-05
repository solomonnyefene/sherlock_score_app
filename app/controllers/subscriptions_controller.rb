class SubscriptionsController < KmAuthenticatedController
  load_and_authorize_resource :account, parent: true

  def create
    # Update Stripe
    stripe_subscription = Stripe::Subscription.create(create_params)
    # Update local cache of subscription data
    subscription_item = stripe_subscription.items.data.first
    subscription.update(
      status: 'active',
      stripe_subscription_id: stripe_subscription.id,
      stripe_plan_id: subscription_item.plan.id,
      stripe_subscription_item_id: subscription_item.id
    )

    if subscription.errors.any?
      render_error status: 400, message: subscription.errors.full_messages
    end
  rescue Stripe::StripeError => e
    log("Stripe error: #{e.message}", :error)
    render_error status: 400, messages: e.message
  end

  def update
    # Update Stripe
    item = Stripe::SubscriptionItem.retrieve(subscription.stripe_subscription_item_id)
    item.plan = params.require(:plan_id)
    item.save
    # Update local cache of subscription data
    unless @subscription.update(update_params)
      render_error status: 400, messages: @subscription.errors.full_messages
    end
  end

  def show
    @subscription = @account.subscription
  end

  private

  def subscription
    @subscription ||= @account.subscription
  end

  def create_params
    {
      items: [{ plan: params.require(:plan_id) }],
      customer: @account.subscription.stripe_customer_id
    }
  end

  def update_params
    params.permit(:plan_id)
  end
end
