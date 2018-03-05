class CustomersController < KmAuthenticatedController
  load_and_authorize_resource :account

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
    customer = Stripe::Customer.retrieve(subscription.stripe_customer_id)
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
    {
      email: current_user.email,
      source: params.require(:stripe_card_id)
    }
  end

  def subscription
    @subscription ||= @account.subscription
  end
end
