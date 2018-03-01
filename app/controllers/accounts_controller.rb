class AccountsController < KmAuthenticatedController
  load_and_authorize_resource

  def index
    @accounts = current_user.accounts
  end
end
