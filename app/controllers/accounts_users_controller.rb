class AccountsUsersController < KmAuthenticatedController
  load_and_authorize_resource :account

  before_action :validate_ownership, only: [:update, :destroy]
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  def index
    @users = @account.users.includes(:accounts_users).where(accounts_users: { account_id: @account.id })
  end

  def create
    params[:emails].map do |email|
      user = User.invite!(email: email)
      AccountsUser.create(user_id: user.id, account_id: @account.id, role: "manager")
    end

    render status: :ok, json: { success: true }
  end

  def update
    @accounts_user = AccountsUser.find_by(account_id: @account.id, user_id: update_params[:user_id])
    @accounts_user.role = update_params[:role] if update_params[:role].present?

    unless @accounts_user.save && @accounts_user.user.update(name: update_params[:name])
      render_error status: 400, messages: @accounts_user.errors.full_messages and return
    end

    render status: 200, json: { success: true }
  end

  def destroy
    @accounts_user = AccountsUser.find_by(account_id: @account.id, user_id: params[:user_id])
    unless @accounts_user.destroy
      render_error status: 500, messages: @accounts_user.errors.full_messages and return
    end
    update_subscription
    render status: 200, json: { success: true }
  end

  private

    def validate_ownership
      head :unauthorized and return unless current_user.accounts_users.first.role === "owner"
    end

    def update_params
      params.permit(:user_id, :role, :name)
    end

    def update_subscription
      seat_subscription = @account
        .subscription
        .subscription_items
        .where("stripe_plan_id LIKE ?", "%seats%")
        .last
      return unless seat_subscription
      Stripe::SubscriptionItem.update(
        seat_subscription.stripe_id,
        quantity: @account.users.where(invitation_token: nil).count
      )
    end
end
