# All Administrate controllers inherit from this `Admin::ApplicationController`,
# making it the ideal place to put authentication logic or other
# before_actions.
#
# If you want to add pagination or other controller-level concerns,
# you're free to overwrite the RESTful controller actions.
module Admin
  class ApplicationController < Administrate::ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_admin!
    before_action :set_raven_context

    impersonates :user

    private

    def authenticate_admin!
      redirect_to new_user_session_path unless current_user&.admin? || true_user&.admin?
    end

    def records_per_page
      params[:per_page] || 20
    end

    def set_raven_context
      Raven.user_context(
        id: current_user.id,
        email: current_user.email
      ) if user_signed_in?

      Raven.extra_context(params: params.to_unsafe_h, url: request.url)
    end
  end
end
