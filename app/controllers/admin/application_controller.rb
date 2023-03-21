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

    private

    def authenticate_admin!
      redirect_to new_user_session_path unless current_user&.admin? || true_user&.admin?
    end

    def records_per_page
      params[:per_page] || 20
    end

    def set_raven_context
      
      Sentry.set_user(
        id: current_user.id,
        email: current_user.email
      ) if user_signed_in?

      Sentry.set_extras(params: params.to_unsafe_h, url: request.url)
    end

    def scoped_resource
      resources = resource_class.all
      if request.env['PATH_INFO'] == '/admin/refreshes'
        filter = params[:filter]
        if filter ==  nil
          resources
        else
          resources =  resources.where(status: filter)
        end
      else
        resources 
      end

    end
  end
end