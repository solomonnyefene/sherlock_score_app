class SubscriptionsController < KmAuthenticatedController
  load_and_authorize_resource :account, parent: true

  def show
    @subscription = @account.subscription
  end
end
