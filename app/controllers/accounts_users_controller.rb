class AccountsUsersController < KmAuthenticatedController
  load_and_authorize_resource :account
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  def index
    @users = @account.users
  end

  def create
    params[:emails].map do |email|
      user = User.invite!(email: email)
      AccountsUser.create(user_id: user.id, account_id: @account.id)
    end

    render status: :ok, json: { success: true }

  end

  private
end
