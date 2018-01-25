module ReportingDB
  class Scores < ReportingDB::Base
    # Returns the average score of active users
    #
    # ```
    # > ReportingDB::Scores.average(lookback: 7, product: Product.last)
    # => 0.28740920096852346
    # ```
    def self.average(lookback: 7, product:)
      query(
        %[
          SELECT AVG(score)
          FROM #{database_for(product)}.current_user_scores_#{lookback}d
        ].squish
      ).first.values.first
    end

    # Returns the number of active users in each score quantile
    #
    # ```
    # > ReportingDB::Scores.quantiles(lookback: 7, product: Product.last)
    # => [
    #      { 'score_range' => 1.0, 'count' => 489 }, #  0 -  25 score quantile
    #      { 'score_range' => 2.0, 'count' => 113 }, # 25 -  50 score quantile
    #      { 'score_range' => 3.0, 'count' => 57 },  # 50 -  75 score quantile
    #      { 'score_range' => 4.0, 'count' => 108 }  # 75 - 100 score quantile
    #    ]
    # ```
    def self.quantiles(bins: 4, lookback: 7, product:)
      query(
        %[
          SELECT CEIL(score * #{bins}) AS score_range, COUNT(*) AS count
          FROM #{database_for(product)}.current_user_scores_#{lookback}d
          GROUP BY 1
        ].squish
      ).to_a
    end

    # Returns the name, occurrence count, weight, and (count * weight) for each
    # weighted event
    #
    # ```
    # > ReportingDB::Scores.breakdown(lookback: 7, product: Product.last)
    # => [
    #      {
    #        'name' => 'ran report',
    #        'counts' => 0.696e3,
    #        'weight' => 1.0,
    #        'event_score => 696.0
    #      },
    #      ...
    #    ]
    # ```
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

    # NOTE: This method will *WRITE* to the reporting database!
    # Updates all tables and views after a change to the weighted events
    #
    # ```
    # > ReportingDB::Scores.refresh!(
    #     product: Product.last,
    #     event_weights: Score.last.event_weights,
    #     quantile: 0.90
    #   )
    # => true
    # ```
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
