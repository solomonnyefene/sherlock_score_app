module ReportingDB
  class Scores < ReportingDB::Base
    def self.average(lookback: 7, product:)
      query(
        %[
          SELECT AVG(score)
          FROM #{database_for(product)}.current_user_scores_#{lookback}d
        ].squish
      ).first.values.first
    end

    def self.quantiles(bins: 4, lookback: 7, product:)
      query(
        %[
          SELECT CEIL(score * #{bins}) AS score_range, COUNT(*) AS count
          FROM #{database_for(product)}.current_user_scores_#{lookback}d
          GROUP BY 1
        ].squish
      ).to_a
    end

    def self.breakdown(lookback: 7, product:)
      db = database_for(product)

      query(
        %[
          SELECT event.name,
                 total_events.counts,
                 weights.weight,
                 total_events.counts * weights.weight AS event_score
          FROM #{db}.event_weights AS weights
          JOIN (
            SELECT event_id, SUM(count) AS counts
              FROM #{db}.user_event_counts
              WHERE days_ago = ?
              GROUP BY event_id
            ) AS total_events ON weights.event_id = total_events.event_id
          JOIN #{db}.events AS event ON weights.event_id = event.id
        ].squish, lookback
      ).to_a
    end

    def self.refresh!(event_weights: [], quantile: 0.90, product:)
      return false unless event_weights.present?

      db = database_for(product)
      placeholders = ('(?, ?), ' * event_weights.length).chomp(', ')
      values = event_weights.flat_map do |event_weight|
        [event_weight[:filter][:event], event_weight[:weight]]
      end

      transaction do
        query("TRUNCATE TABLE #{db}.event_weights;")
        query("INSERT INTO #{db}.event_weights VALUES #{placeholders};", *values)
        query("CALL #{db}.refresh_score_model(?);", quantile)
      end
    end
  end
end
