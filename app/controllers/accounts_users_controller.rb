class AccountsUsersController < KmAuthenticatedController
  load_and_authorize_resource :account

  def index
    @users = @account.users
  end
end
