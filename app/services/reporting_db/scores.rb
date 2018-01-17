module ReportingDB
  class Scores < ReportingDB::Base
    def self.average(lookback: 14)
      query(
        %(
          SELECT AVG(score)
          FROM current_user_scores
          WHERE duration = ?
        ).squish, lookback
      ).first.values.first
    end

    def self.quantiles(bins: 5, lookback: 14)
      []
    end
  end
end
