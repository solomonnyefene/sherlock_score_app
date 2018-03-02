class CustomersController < KmAuthenticatedController
  load_and_authorize_resource :account

  def create
    customer = Stripe::Customer.create(create_params)

    unless subscription.update(stripe_id: customer.id, last_four: params[:last_four])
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
      source: params.require(:stripe_token)
    }
  end

  def subscription
    @subscription ||= @account.subscription
  end
end
