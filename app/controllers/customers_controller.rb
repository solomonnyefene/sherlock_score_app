class CustomersController < KmAuthenticatedController
  load_and_authorize_resource :account

  before_action :log_stripe_errors, if: :no_stripe_key?

  def create
    # Update Stripe
    customer = Stripe::Customer.create(create_params)
    # Update local cache of subscription data
    card = customer.sources.data.first
    subscription.update(
      stripe_customer_id: customer.id,
      stripe_card_id: card.id,
      last_four: card.last4
    )

    if subscription.errors.any?
      render_error status: 400, messages: subscription.errors.full_messages
    end
  rescue Stripe::StripeError => e
    log("Stripe error: #{e.message}", :error)
    render_error status: 400, messages: e.message
  end

  def update
    # Update Stripe
    customer = Stripe::Customer.retrieve(subscription.stripe_customer_id, default_stripe_params)
    customer.source = params.require(:stripe_card_id)
    customer.save
    # Update local cache of subscription data
    card = customer.sources.data.first
    subscription.update(
      stripe_card_id: card.id,
      last_four: card.last4
    )

    if subscription.errors.any?
      render_error status: 400, messages: subscription.errors.full_messages
    end
  rescue Stripe::StripeError => e
    log("Stripe error: #{e.message}", :error)
    render_error status: 400, messages: e.message
  end

  private

  def create_params
    default_stripe_params.merge(
      email: current_user.email,
      source: params.require(:stripe_card_id)
    )
  end

  def default_stripe_params
    { api_key: ENV['STRIPE_SECRET_API_KEY'] }
  end

  def subscription
    @subscription ||= @account.subscription
  end

  def log_stripe_errors
    logger.error "Stripe error: No secret key set. key=#{ENV['STRIPE_SECRET_API_KEY'].inspect}"
  end

  def no_stripe_key?
    ENV['STRIPE_SECRET_API_KEY'].blank?
  end
end
