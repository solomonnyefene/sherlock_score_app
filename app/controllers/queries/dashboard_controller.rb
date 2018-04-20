module Queries
  class DashboardController < Queries::QueryController
    def active_users
      @top = db.top_active_users(limit: 20, **query_params)
    end

    def summary
      @average_score = db.average_score(query_params)
      @total_score = db.total_score(query_params)
      @count = db.count_active_users(query_params)
      @over_time = db.score_over_time(query_params)
    end

    def charts
      @quantiles = db.score_quantiles(query_params)
      @count = db.count_active_users(query_params)
      @over_time = db.score_over_time(query_params)
      @active_users = db.active_users_over_time(**query_params)
      @last_export = db.updated_at
    end

    def event_breakdown
      @breakdown = db.score_breakdown(**query_params, **sorting_params)
    end

    private

    def sorting_params
      params.permit(
        :by,
        :order
      ).to_h.symbolize_keys
    end

    def query_params
      { lookback: lookback }
    end
  end
end
