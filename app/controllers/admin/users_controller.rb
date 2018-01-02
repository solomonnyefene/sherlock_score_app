class Admin::UsersController < ApplicationController
  skip_before_action :verify_authenticity_token
  http_basic_authenticate_with :name => ENV['ADMIN_USER'] || "test", :password => ENV['ADMIN_PASSWORD'] || "test"
  after_action :authenticated
  
  def authenticated
    session[:admin_authenticated] = true
  end

  def index
    @users = User.joins(:products).merge(Product.all)
  end

  def become
    sign_in(:user, User.find(params[:id]), { :bypass => true })
    redirect_to "/dashboard"
  end

  def update_product
    user = User.find(params[:id])
    product = user.products.first
    req = JSON.parse(request.raw_post)

    if req["km_product_id"]
      product.km_product_id = req["km_product_id"]
    end

    if req["km_auth_token"]
      product.km_auth_token = req["km_auth_token"]
    end

    product.save

    render json: { updated: true }
  end
end
