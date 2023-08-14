class UserDeletionsController < ApplicationController
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  http_basic_authenticate_with name: ENV.fetch("USER_DELETIONS_AUTH_KEY", SecureRandom.hex),
                               password: ""

  def index
    user_deletions = {}
    Product.active.each do |product|
      product.query do |query|
        del = query.privacy.user_deletions
        user_deletions[product.km_key] = del.map { |d| d["tracking_id"] }
      end
    end
    render json: user_deletions
  end

  private
end
