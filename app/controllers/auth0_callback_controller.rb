class Auth0CallbackController < ApplicationController
  def show
    @user = User.from_omniauth(request.env["omniauth.auth"])

    if @user.persisted?
      sign_in @user
      redirect_to request.env['omniauth.origin'] || root_url
    else
      session["devise.auth0"] = request.env["omniauth.auth"]
      redirect_to new_user_registration_url
    end
  end
end
