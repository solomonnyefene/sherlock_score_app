class Auth0CallbackController < ApplicationController
  def show
    @user = User.from_omniauth(request.env["omniauth.auth"])

    if @user.persisted?
      sign_in_and_redirect @user, event: :authentication # this will throw if @user is not activated
    else
      session["devise.auth0"] = request.env["omniauth.auth"]
      redirect_to new_user_registration_url
    end
  end
end
