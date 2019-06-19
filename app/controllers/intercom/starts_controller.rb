module Intercom
  class StartsController < ApplicationController
    skip_before_action :verify_authenticity_token

    def create
      @product = User.find_by_email(params[:admin][:email]).products.first

      @score = @product.scores.first
      @product.query do |query|
        @user = query.users(
          lookback: @score.lookback,
          matches: params[:customer][:user_id],
          profile_id: @score.id,
          respect_blacklist: false,
          include: {
            activation_rate: true,
            adoption_rate_overall: true,
            display_name: true,
            frequency: true,
            id: true,
            score: true,
            tracking_id: true
          }
        ).first&.symbolize_keys
      end
    end
  end
end
