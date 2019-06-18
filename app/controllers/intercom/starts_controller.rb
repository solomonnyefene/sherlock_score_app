module Intercom
  class StartsController < ApplicationController
    skip_before_action :verify_authenticity_token

    def create
      @product = User.find_by_email(params[:admin][:email]).products.first

      @score = @product.scores.first
      @product.query do |query|
        @user = query.users(
          profile_id: @score.id,
          matches: params[:customer][:user_id],
          respect_blacklist: false,
          include: {
            activation_rate: true,
            adoption_rate_overall: true,
            display_name: true,
            id: true,
            name: true,
            score: true,
            tracking_id: true
          }
        ).first&.symbolize_keys
      end
    end
  end
end
