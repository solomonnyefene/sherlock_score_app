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

    def self.quantiles(bins: 4, lookback: 14)
      query(
        %{
          SELECT COUNT(*) AS count, (CASE #{bucket(bins)} END) AS score_range
          FROM current_user_scores
          WHERE duration = ?
          GROUP BY score_range;
        }.squish, lookback
      ).to_a
    end

    # private

    def self.bucket(count)
      count.times.map do |num|
        floor = num.to_f / count
        ceiling = (num + 1).to_f / count

        "WHEN score > #{floor} AND score <= #{ceiling} THEN '(#{floor}, #{ceiling}]'"
      end.join(' ')
    end

    def self.breakdown(lookback: 14)
      query(
        %(
          SELECT events.name,
                 total_events.counts,
                 event_weights.weight,
                 total_events.counts * event_weights.weight AS event_score
          FROM event_weights
          JOIN (
            SELECT event_id, SUM(count) AS counts
              FROM user_event_counts
              WHERE days_ago = ?
              GROUP BY event_id
            ) AS total_events ON event_weights.event_id = total_events.event_id
          JOIN events ON event_weights.event_id = events.id
        ).squish, lookback
      ).to_a
    end
  end
end
