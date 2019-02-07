module App
  class DashboardsController < KmAuthenticatedController
    load_resource :score

    MIN_SCORE_CHANGE = 0.1 # include >= 10% as red hot, and <= -10% as ice cold

    DEFAULT_LIMIT = 5

    def index
      authorize! :read, @score

      default_segments = @score.segments.where(default: true).index_by(&:name)
      @segments = {
        red_hot: default_segments['🔥 Red hot']&.id,
        red_hot_accounts: default_segments['🔥 Red hot accounts']&.id,
        ice_cold: default_segments['❄️ Ice cold']&.id,
        ice_cold_accounts: default_segments['❄️ Ice cold accounts']&.id,
        new_users: default_segments['✨ New users']&.id,
        new_accounts: default_segments['✨ New accounts']&.id,
        most_engaged: default_segments['Most engaged']&.id,
        most_engaged_accounts: default_segments['Most engaged - accounts']&.id,
      }

      ReportingDB::Connection.for_product(@score.product)  do |db|
        @over_time = db.score_over_time(@score.id, lookback: @score.lookback)

        @total_score = @over_time.blank? ? 0 : @over_time.first['total_score']
        @average_score = @over_time.blank? ? 0 : @over_time.first['avg_score']
        @active_users = @over_time.blank? ? 0 : @over_time.first['active_users']
        @active_accounts = @over_time.blank? ? 0 : @over_time.first['active_groups']
        @count = @over_time.blank? ? 0 : @over_time.first['active_users']
      end
    end

    private

    def query_params
      {
        profile_id: @score.id,
        order_by: 'score',
        desc: true,
        limit: DEFAULT_LIMIT
      }
    end

    def user_params
      query_params.merge(
        profile_users_only: true,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          email: true,
          display_name: true,
          score: true,
          score_change: true
        }
      )
    end

    def group_params
      query_params.merge(
        profile_groups_only: true,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          score: true,
          score_change: true
        }
      )
    end

    def split_red_hot_ice_cold(results)
      rows = results.all

      red_hot = rows.select { |row| row['score_change'].positive? }
      ice_cold = rows.select { |row| row['score_change'].negative? }

      top_red_hot = red_hot.slice(0, DEFAULT_LIMIT) || []
      top_ice_cold = ice_cold.reverse.slice(0, DEFAULT_LIMIT) || []

      [top_red_hot, top_ice_cold]
    end
  end
end
