class MeController < AuthenticatedController
  skip_before_action :verify_authenticity_token
  respond_to :json

  # @TODO Use jbuilder to restrict the columns returned.
  def get
    render json: {
      success: true,
      data: {
        currentUser: current_user,
        currentPlan: current_user.accounts.first.subscription[:stripe_plan_id],
        productIds: current_user.products.map(&:id)
      }
    }, status: 200
  end
end
