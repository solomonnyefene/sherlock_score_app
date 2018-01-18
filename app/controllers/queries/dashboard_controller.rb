module Queries
  class DashboardController < Queries::QueryController
    def index
      @count = ::ReportingDB::ActiveUsers.count(lookback: lookback)
      @top = ::ReportingDB::ActiveUsers.top(20, lookback: lookback)
      @average_score = ::ReportingDB::Scores.average(lookback: lookback)
      @quantiles = ::ReportingDB::Scores.quantiles(bins: 4, lookback: lookback)
      @breakdown = ::ReportingDB::Scores.breakdown(lookback: lookback)
    end

    private

    def lookback
      @score.lookback_in_days
    end
  end
end
