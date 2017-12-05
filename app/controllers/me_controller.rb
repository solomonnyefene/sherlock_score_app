class MeController < AuthenticatedController
  respond_to :json

  # @TODO Use jbuilder to restrict the columns returned.
  def get
    render json: {
      success: true,
      data: {
        currentUser: current_user
      }
    }, status: 200
  end
end
