module App
  class FrequenciesController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @over_time = query.frequency_over_time(
          group_id: params[:account_id],
          profile_id: @score.id,
          lookback: lookback
        ).all
        @frequency = @over_time.size
      end
    end

    helper_method :lookback

    private

    def lookback
      params[:lookback]&.to_i || @score.lookback
    end
  end
end
