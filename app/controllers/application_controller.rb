class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception

  include Rescueable

  def log(message, level = :info)
    Rails.logger.send(level, message)
  end

  private

  def after_sign_up_path_for(_resource)
    new_km_registration_path
  end
end
