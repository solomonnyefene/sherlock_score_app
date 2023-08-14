module App
  class FrequenciesController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @over_time = query.frequency_over_time(
          days_ago: lookback,
          group_id: params[:account_id],
          profile_id: @score.id,
          lookback: @score.lookback,
          user_id: params[:user_id]
        ).all
        @first = @over_time.first["count"]
        last = @over_time.last["count"]
        @changed = ((@first - last) / last.to_f) * 100 if last.positive?
      end
    end

    helper_method :lookback

    private

      def lookback
        params[:lookback]&.to_i || 30
      end
  end
end
