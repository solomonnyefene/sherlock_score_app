class Auth0CallbackController < ApplicationController
  def show
    puts "THIS IS AUTH>>> #{request.env["omniauth.auth"]}"
    @user = current_user || User.from_omniauth(request.env["omniauth.auth"])

    auth_provider = ::Oauth::Auth0.new(request, params, @user)
    auth_provider.update_connection_authorization

    if @user.persisted?
      sign_in @user
      redirect_to request.env['omniauth.origin'] || root_url
    else
      session["devise.auth0"] = request.env["omniauth.auth"]
      redirect_to new_user_registration_url
    end
  end
end
