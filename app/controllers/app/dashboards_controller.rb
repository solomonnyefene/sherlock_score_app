module App
  class DashboardsController < KmAuthenticatedController
    load_and_authorize_resource :score

    def show
      default_segments = @score.segments.where(default: true).index_by(&:name)
      @segments = {
        ice_cold: default_segments['❄️ Ice cold']&.id,
        ice_cold_accounts: default_segments['❄️ Ice cold accounts']&.id,
        new_accounts: default_segments['✨ New accounts']&.id,
        new_users: default_segments['✨ New users']&.id,
        red_hot: default_segments['🔥 Red hot']&.id,
        red_hot_accounts: default_segments['🔥 Red hot accounts']&.id
      }

      @score.product.query do |query|
        @over_time = query.misc.score_over_time(@score.id)
        # @over_time = Rails.cache.fetch(
        #   "#{@score.cache_key_with_version}/score_over_time",
        #   expires_in: 2.minutes
        # ) { query.misc.score_over_time(@score.id) }
      end

      current_stats = @over_time.first || {}
      previous_stats = @over_time[@score.lookback] || {}

      @active_accounts = current_stats['active_groups'] || 0
      @active_accounts_previous = previous_stats['active_groups'] || 0
      @active_users = current_stats['active_users'] || 0
      @active_users_previous = previous_stats['active_users'] || 0
      @average_score = current_stats['avg_score'] || 0
      @average_score_previous = previous_stats['avg_score'] || 0
      @count = current_stats['active_users'] || 0
      @integrated_connections = @score.product.connection_authorizations.count > 0
      @total_score = current_stats['total_score'] || 0
      @total_score_previous = previous_stats['total_score'] || 0
    end
  end
end
