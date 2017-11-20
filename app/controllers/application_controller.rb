class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception

  include Rescueable

  private

  def after_sign_up_path_for(_resource)
    new_km_registration_path
  end
end
