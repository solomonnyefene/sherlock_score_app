module App
  class DashboardsController < KmAuthenticatedController
    load_resource :score

    def index
      authorize! :read, @score

      ReportingDB::Connection.for_product(@score.product)  do |db|
        @over_time = db.score_over_time(@score.id, query_params)

        @top_users = db.top_active_users(@score.id, **query_params)
        @new_users = db.new_users(@score.id, @score.lookback_in_days)

        @top_accounts = db.top_accounts(@score.id, **top_accounts_params)
        @new_accounts = db.new_groups(@score.id, **top_accounts_params)

        @red_hot_accounts = db.groups(
          profile_id: @score.id,
          red_hot: true,
          by: 'score_change',
          display_trait: @score.product.display_trait,
          trait_scope: @score.product.display_trait_scope,
        )
        @ice_cold_accounts = db.groups(
          profile_id: @score.id,
          ice_cold: true,
          by: 'score_change',
          order: 'ASC',
          display_trait: @score.product.display_trait,
          trait_scope: @score.product.display_trait_scope,
        )

        @red_hot_users = db.users(
          profile_id: @score.id,
          red_hot: true,
          by: 'score_change',
        )
        @ice_cold_users = db.users(
          profile_id: @score.id,
          ice_cold: true,
          by: 'score_change',
          order: 'ASC'
        )

        @total_score = @over_time.blank? ? 0 : @over_time.first['total_score']
        @average_score = @over_time.blank? ? 0 : @over_time.first['avg_score']
        @active_users = @over_time.blank? ? 0 : @over_time.first['active_users']
        @active_accounts = @over_time.blank? ? 0 : @over_time.first['active_groups']
        @count = @over_time.blank? ? 0 : @over_time.first['active_users']
      end
    end

    private

    def top_accounts_params
      query_params.merge(
        display_trait: @score.product.display_trait,
        trait_scope: @score.product.display_trait_scope,
      )
    end

    def query_params
      { lookback: @score.lookback_in_days }
    end
  end
end
