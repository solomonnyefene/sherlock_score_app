module App
  class AdoptionsController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @adoption = query.adoption_over_time(
          days_ago: days_ago,
          events: @score.events,
          group_id: params[:account_id],
          lookback: @score.lookback,
          profile_id: @score.id,
          user_id: params[:user_id]
        ).all
        first = @adoption.first["adoption_rate"]
        last = @adoption.last["adoption_rate"]
        @changed = last.zero? ? first : (first - last / last)
      end
    end

    private

      def days_ago
        params[:lookback]&.to_i || 6
      end
      helper_method :days_ago
  end
end
