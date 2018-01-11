module Queries
  class QueryController < AuthenticatedController
    load_and_authorize_resource :score
    respond_to :json

    CENSORING_PERCENTILE = 0.9

    def quantile_score
      sql = "SELECT quantile_score(#{ CENSORING_PERCENTILE }, #{ days_ago })"

      result = SCORE_DB.query(sql, as: :array)
      result.first.first # This is a bit awkward.
    end

    def score
      @score
    end

    def days_ago
      score.config['lookback'] / 86400000
    end
  end
end
