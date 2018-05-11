class SubscriptionsController < KmAuthenticatedController
  load_and_authorize_resource :account, parent: true

  before_action :log_stripe_errors, if: :no_stripe_key?

  rescue_from Stripe::StripeError, with: :stripe_error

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
  end

  def update
    # Update Stripe
    item = Stripe::SubscriptionItem.retrieve(subscription.stripe_subscription_item_id, default_stripe_params)
    item.plan = params.require(:plan_id)
    item.save
    # Update local cache of subscription data
    unless @subscription.update(stripe_plan_id: params[:plan_id])
      render_error status: 400, messages: @subscription.errors.full_messages
    end
  end

  def destroy
    # Cancel Stripe subscription
    Stripe::Subscription.retrieve(
      subscription.stripe_subscription_id,
      default_stripe_params
    ).delete

    # Update local cache of subscription data and destroy user
    transaction = ActiveRecord::Base.transaction do
      subscription.update(status: 'canceled')
      @account.accounts_users.destroy_all
      current_user.destroy
    end

    if transaction
      Devise.sign_out_all_scopes ? sign_out : sign_out(:user)

      redirect_to after_sign_out_path_for :user, notice: 'Your account has been successfully cancelled. We hope to see you again soon.'
    else
      render_error status: 400, messages: subscription.errors.full_messages + current_user.errors.full_messages
    end
  end

  private

  def stripe_error(exception)
    log("Stripe error: #{exception.message}", :error)
    render_error status: 400, messages: [exception.message]
  end

  def subscription
    @subscription ||= @account.subscription
  end

  def create_params
    default_stripe_params.merge(
      items: [{ plan: params.require(:plan_id) }],
      customer: @account.subscription.stripe_customer_id,
      coupon: params[:coupon]
    ).compact
  end

  def default_stripe_params
    { api_key: ENV['STRIPE_SECRET_API_KEY'] }
  end

  def log_stripe_errors
    logger.error "Stripe error: No secret key set. key=#{ENV['STRIPE_SECRET_API_KEY'].inspect}"
  end

  def no_stripe_key?
    ENV['STRIPE_SECRET_API_KEY'].blank?
  end
end
