module Queries
  class DashboardController < Queries::QueryController
    def index
      @count = db.count_active_users(query_params)
      @top = db.top_active_users(limit: 20, **query_params)
      @average_score = db.average_score(query_params)
      @quantiles = db.score_quantiles(query_params)
      @breakdown = db.score_breakdown(query_params)
      @over_time = db.score_over_time(query_params)
    end

    private

    def query_params
      { lookback: lookback }
    end
  end
end
