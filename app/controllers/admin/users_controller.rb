class Admin::UsersController < ApplicationController
  http_basic_authenticate_with :name => ENV['ADMIN_USER'] || "test", :password => ENV['ADMIN_PASSWORD'] || "test"
  after_action :authenticated
  
  def authenticated
    session[:admin_authenticated] = true
  end

  def index
    @users = User.all
  end

  def become
    sign_in(:user, User.find(params[:id]), { :bypass => true })
    redirect_to "/dashboard"
  end
end
