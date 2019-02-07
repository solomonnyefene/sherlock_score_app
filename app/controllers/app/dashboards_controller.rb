module App
  class DashboardsController < KmAuthenticatedController
    load_resource :score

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
  end
end
