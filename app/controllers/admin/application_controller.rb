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

    impersonates :user

    def authenticate_admin!
      redirect_to new_user_session_path unless current_user&.admin? || true_user&.admin?
    end

    def records_per_page
      params[:per_page] || 20
    end
  end
end
