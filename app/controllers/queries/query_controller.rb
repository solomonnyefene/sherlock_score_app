module Queries
  class QueryController < KmAuthenticatedController
    load_and_authorize_resource :score
    respond_to :json

    CENSORING_PERCENTILE = 0.9

    def quantile_score
      sql = "SELECT quantile_score(#{ CENSORING_PERCENTILE }, 0,  #{ days_ago })"

      result = $reporting_db.query(sql, as: :array)
      result.first.first # This is a bit awkward.
    end

    def score
      @score
    end

    def days_ago
      score.config['lookback'] / 86400000
    end

    def lookback
      @score.lookback_in_days
    end
  end
end
