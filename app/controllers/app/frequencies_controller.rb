module App
  class FrequenciesController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @over_time = query.frequency_over_time(
          group_id: params[:account_id],
          profile_id: @score.id,
          lookback: @score.lookback
        ).all
        @frequency = @over_time.size
      end
    end
  end
end
