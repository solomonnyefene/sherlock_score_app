class ApplicationController < ActionController::Base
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
    Raven.user_context(
      id: current_user.id,
      email: current_user.email
    ) if user_signed_in?

    Raven.extra_context(params: params.to_unsafe_h, url: request.url)
  end
end
