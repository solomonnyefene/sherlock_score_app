module ReportingDB
  class Scores < ReportingDB::Base
    def self.average(lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(
        %(
          SELECT AVG(score)
          FROM #{ score_table }
          WHERE duration = ?
        ).squish, lookback
      ).first.values.first
    end

    def self.quantiles(bins: 4, lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(
        %{
          SELECT CEIL(score * #{bins}) AS score_range, COUNT(*) AS count
          FROM #{ score_table }
          WHERE duration = ?
          GROUP BY 1
        }.squish, lookback
      ).to_a
    end

    def self.breakdown(lookback: 7)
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

    def self.refresh!(event_weights: [], quantile: 0.90)
      return false unless event_weights.present?

      placeholders = ('(?, ?), ' * event_weights.length).chomp(', ')
      values = event_weights.flat_map do |event_weight|
        [event_weight[:filter][:event], event_weight[:weight]]
      end

      transaction do
        query('TRUNCATE TABLE event_weights;')
        query("INSERT INTO event_weights VALUES #{placeholders};", *values)
        query('CALL refresh_score_model(?);', quantile)
      end
    end
  end
end
