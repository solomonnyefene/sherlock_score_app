class MeController < AuthenticatedController
  def index
    render json: {
      success: true,
      data: {
        currentUser: current_user
      }
    }
  end
end
