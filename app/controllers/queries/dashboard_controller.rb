module Queries
  class DashboardController < Queries::QueryController
    def index
      @count = ReportingDB::ActiveUsers.count(query_params)
      @top = ReportingDB::ActiveUsers.top(20, query_params)
      @average_score = ReportingDB::Scores.average(query_params)
      @quantiles = ReportingDB::Scores.quantiles(query_params)
      @breakdown = ReportingDB::Scores.breakdown(query_params)
    end

    private

    def query_params
      { lookback: lookback, product: product }
    end
  end
end
