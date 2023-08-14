module App
  class DaysActiveController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @over_time = query.frequency_over_time(
          days_ago: lookback,
          group_id: params[:account_id],
          include_user_details: true,
          lookback: 1,
          profile_id: @score.id,
          user_id: params[:user_id]
        ).all
        @over_time.each do |record|
          user_ids = record.delete("user_ids")
          next unless record["count"].positive?
          record["users"] = query.users(
            order_by: :score,
            profile_id: @score.id,
            user_id: user_ids.split(","),
            include: {
              activation_rate: true,
              email: true,
              first_seen: true,
              id: true,
              last_seen: true,
              name: true,
              score: true,
              score_change: true
            }
          ).all
        end
      end
    end

    private

      def lookback
        params[:lookback]&.to_i || 30
      end
      helper_method :lookback
  end
end
