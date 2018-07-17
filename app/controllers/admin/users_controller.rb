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
      valid_input = subscription.present? && date?(params.require(:trial_end))

      if valid_input && subscription.update(trial_params)
        render json: { updated: true }
      else
        render json: { updated: false }, status: 400
      end
    end

    def trial_params
      {
        trial_end: DateTime.iso8601(params.require(:trial_end)).iso8601
      }
    end

    def date?(date)
      DateTime.iso8601(date).present?
    rescue ArgumentError
      false
    end
  end
end
