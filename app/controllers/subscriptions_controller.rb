class SubscriptionsController < KmAuthenticatedController
  load_and_authorize_resource :account, parent: true

  def create
    Stripe::Subscription.create(create_params)

    unless subscription.update(status: 'active')
      render_error status: 400, message: subscription.errors.full_messages
    end
  rescue Stripe::StripeError => e
    log("Stripe error: #{e.message}", :error)
    render_error status: 400, messages: e.message
  end

  def update
    @subscription = @account.subscription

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
      customer: @account.subscription.stripe_id
    }
  end

  def update_params
    params.permit(:plan_id)
  end
end
