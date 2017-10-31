class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception

  private

  def after_sign_up_path_for(resource)
    new_km_registration_path
  end
end
