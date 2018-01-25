module ReportingDB
  # Methods in the ScoresQueries module pertain to querying information about
  # scores, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module ScoresQueries
    # Returns the average score of active users
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.average_score(lookback: 7)
    # => 0.28740920096852346
    # ```
    def average_score(lookback: 7)
      query(
        %[
          SELECT AVG(score)
          FROM current_user_scores_#{lookback}d
        ].squish
      ).first.values.first
    end

    # Returns the number of active users in each score quantile
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.score_quantiles(lookback: 7, product: Product.last)
    # => [
    #      { 'score_range' => 1.0, 'count' => 489 }, #  0 -  25 score quantile
    #      { 'score_range' => 2.0, 'count' => 113 }, # 25 -  50 score quantile
    #      { 'score_range' => 3.0, 'count' => 57 },  # 50 -  75 score quantile
    #      { 'score_range' => 4.0, 'count' => 108 }  # 75 - 100 score quantile
    #    ]
    # ```
    def score_quantiles(bins: 4, lookback: 7)
      query(
        %[
          SELECT CEIL(score * #{bins}) AS score_range, COUNT(*) AS count
          FROM current_user_scores_#{lookback}d
          GROUP BY 1
        ].squish
      ).to_a
    end

    # Returns the name, occurrence count, weight, and (count * weight) for each
    # weighted event
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.score_breakdown(lookback: 7)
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
    def score_breakdown(lookback: 7)
      query(
        %[
          SELECT event.name,
                 total_events.counts,
                 weights.weight,
                 total_events.counts * weights.weight AS event_score
          FROM event_weights AS weights
          JOIN (
            SELECT event_id, SUM(count) AS counts
              FROM user_event_counts
              WHERE days_ago = ?
              GROUP BY event_id
            ) AS total_events ON weights.event_id = total_events.event_id
          JOIN events AS event ON weights.event_id = event.id
        ].squish, lookback
      ).to_a
    end

    # NOTE: This method will *WRITE* to the reporting database!
    # Updates all tables and views after a change to the weighted events
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.refresh!(
    #     event_weights: Score.last.event_weights,
    #     quantile: 0.90
    #   )
    # => true
    # ```
    def refresh!(event_weights: [], quantile: 0.90)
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
