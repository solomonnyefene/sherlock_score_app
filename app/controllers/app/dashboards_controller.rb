module App
  class DashboardsController < KmAuthenticatedController
    load_resource :score

    MIN_SCORE_CHANGE = 0.1 # include >= 10% as red hot, and <= -10% as ice cold
    DEFAULT_LIMIT = 5

    def index
      authorize! :read, @score

      ReportingDB::Connection.for_product(@score.product)  do |db|
        @over_time = db.score_over_time(@score.id, query_params)

        @top_users = db.top_active_users(@score.id, **query_params)
        @new_users = db.new_users(@score.id, @score.lookback)

        @top_accounts = db.top_accounts(@score.id, **top_accounts_params)
        @new_accounts = db.new_groups(@score.id, **top_accounts_params)

        @total_score = @over_time.blank? ? 0 : @over_time.first['total_score']
        @average_score = @over_time.blank? ? 0 : @over_time.first['avg_score']
        @active_users = @over_time.blank? ? 0 : @over_time.first['active_users']
        @active_accounts = @over_time.blank? ? 0 : @over_time.first['active_groups']
        @count = @over_time.blank? ? 0 : @over_time.first['active_users']
      end

      @score.product.query do |query|
        @red_hot_accounts, @ice_cold_accounts = split_red_hot_ice_cold(query.groups(
          profile_id: @score.id,
          profile_groups_only: true,
          min_score_change: 0.1,
          order_by: 'score_change',
          include: {
            id: true,
            tracking_id: true,
            name: true,
            score: true,
            score_change: true
          }
        ))

        @red_hot_users, @ice_cold_users = split_red_hot_ice_cold(query.users(
          profile_id: @score.id,
          profile_users_only: true,
          min_score_change: 0.1,
          order_by: 'score_change',
          include: {
            id: true,
            tracking_id: true,
            name: true,
            email: true,
            display_name: true,
            score: true,
            score_change: true
          }
        ))
      end
    end

    private

    def split_red_hot_ice_cold(results)
      rows = results.all

      red_hot = rows.select { |row| row['score_change'].positive? }
      ice_cold = rows.select { |row| row['score_change'].negative? }

      top_red_hot = red_hot.slice(0, DEFAULT_LIMIT) || []
      top_ice_cold = ice_cold.reverse.slice(0, DEFAULT_LIMIT) || []

      [top_red_hot, top_ice_cold]
    end

    def top_accounts_params
      query_params.merge(
        display_trait: @score.product.display_trait,
        trait_scope: @score.product.display_trait_scope,
      )
    end

    def query_params
      { lookback: @score.lookback }
    end
  end
end
