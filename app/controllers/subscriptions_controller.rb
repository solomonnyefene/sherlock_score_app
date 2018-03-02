class SubscriptionsController < KmAuthenticatedController
  load_and_authorize_resource :account, parent: true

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

  def update_params
    params.permit(:plan_name)
  end
end
