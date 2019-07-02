module App
  class DaysActiveController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @over_time = query.frequency_over_time(
          days_ago: lookback,
          group_id: params[:account_id],
          profile_id: @score.id,
          lookback: 1,
          user_id: params[:user_id]
        ).all
      end
    end

    private

    def lookback
      params[:lookback]&.to_i || 30
    end
    helper_method :lookback
  end
end
