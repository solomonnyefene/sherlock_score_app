module Admin
  class UsersController < ApplicationController
    skip_before_action :verify_authenticity_token
    http_basic_authenticate_with name: ENV['ADMIN_USER'], password: ENV['ADMIN_PASSWORD']
    after_action :authenticated

    def authenticated
      session[:admin_authenticated] = true
    end

    def index
      @users = User.joins(:products).merge(Product.all).order('id DESC')
    end

    def become
      sign_in(:user, User.find(params[:id]), bypass: true)
      redirect_to '/dashboard'
    end

    def update_product
      user = User.find(params[:id])
      product = user.products.first
      req = JSON.parse(request.raw_post)

      product.km_product_id = req['km_product_id'] if req['km_product_id']
      product.km_auth_token = req['km_auth_token'] if req['km_auth_token']
      product.save

      render json: { updated: true }
    end

    def update_subscription
      user = User.find(params[:id])
      subscription = user.accounts.first.subscription
      req = JSON.parse(request.raw_post)

      subscription.trial_end = req['trial_end'] if req['trial_end']
      subscription.save

      render json: { updated: true }
    end
  end
end
