class ApplicationController < ActionController::Base
  before_action :store_user_location!, if: :storable_location?

  protect_from_forgery with: :exception

  include Rescueable

  before_action :set_raven_context

  impersonates :user

  def log(message, level = :info)
    Rails.logger.send(level, message)
  end

  private

    def after_sign_up_path_for(_resource)
      new_km_registration_path
    end

    def after_sign_out_path_for(_resource)
      return root_url unless Gatekeeper.enabled?(:auth0)
      "https://sherlockscore.com"
    end

    def set_raven_context
      Sentry.set_user(
        id: current_user.id,
        email: current_user.email
      ) if user_signed_in?

      Sentry.set_extras(params: params.to_unsafe_h, url: request.url)
    end

    # Its important that the location is NOT stored if:
    # - The request method is not GET (non idempotent)
    # - The request is handled by a Devise controller such as Devise::SessionsController as that could cause an
    #    infinite redirect loop.
    # - The request is an Ajax request as this can lead to very unexpected behaviour.
    def storable_location?
      request.get? && is_navigational_format? && !devise_controller? && !request.xhr?
    end

    def store_user_location!
      # :user is the scope we are authenticating
      store_location_for(:user, request.fullpath)
    end
end
