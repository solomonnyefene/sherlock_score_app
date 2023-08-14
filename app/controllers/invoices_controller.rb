class InvoicesController < KmAuthenticatedController
  load_and_authorize_resource :account

  def index
    @invoices = subscription.stripe_customer_id ? Stripe::Invoice.list(index_params).data : []
  rescue Stripe::StripeError => e
    log("Stripe error: #{e.message}", :error)
    render_error status: 502, messages: [e.message]
  end

  private

    def subscription
      @subscription ||= @account.subscription
    end

    def index_params
      {
        customer: subscription.stripe_customer_id,
        limit: 100
      }
    end
end
