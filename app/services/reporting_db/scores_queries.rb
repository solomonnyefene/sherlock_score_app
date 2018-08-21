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
    def average_score(profile_id, lookback: 7)
      query(
        %[
          SELECT AVG(score)
          FROM current_user_scores_#{lookback}d
          WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
          AND profile_id = ?
        ].squish, profile_id
      ).first.values.first
    end

    # Returns the total score of active users
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.total_score(lookback: 7)
    # => 2355
    # ```
    def total_score(profile_id, lookback: 7)
      query(
        %[
          SELECT SUM(score)
          FROM current_user_scores_#{lookback}d
          WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
          AND profile_id = ?
        ].squish, profile_id
      ).first.values.first
    end

    def score_aggregates(profile_id, lookback: 7)
      query(
        %[
          SELECT SUM(score) total_score, AVG(score) average_score
          FROM (
            SELECT user_id,
              1 - EXP(SUM(score) * (SELECT -lambda FROM score_parameters
                                    WHERE duration = ?
                                    AND profile_id = ?)) AS score
            FROM user_event_profile_scores
            WHERE days_ago < ?
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores
          WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
        ].squish, lookback, profile_id, lookback, profile_id
      ).first.symbolize_keys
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
    def score_quantiles(profile_id, bins: 4, lookback: 7)
      query(
        %[
          SELECT CEIL(score * #{bins}) AS bucket, COUNT(*) AS count
          FROM (
            SELECT user_id,
              1 - EXP(SUM(score) * (SELECT -lambda FROM score_parameters
                                    WHERE duration = ?
                                    AND profile_id = ?)) AS score
            FROM user_event_profile_scores
            WHERE days_ago < ? AND profile_id = ?
            GROUP BY user_id
          ) user_scores
          WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY 1
          ORDER BY bucket DESC
        ].squish, lookback, profile_id, lookback, profile_id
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
    def score_breakdown(profile_id, lookback: 7, by: 'percentage_of_total_score', order: 'DESC')
      query(
        %[
          SELECT event_weights.event_id as id,
            events.name,
            CAST(SUM(count) as UNSIGNED) AS counts,
            weight,
            SUM(weight * count) AS event_score,
            (SUM(weight * count) / MIN(total_score)) * 100 AS percentage_of_total_score
          FROM event_weights
            JOIN events ON events.id = event_weights.event_id
            JOIN user_event_counts counts ON counts.event_id = event_weights.event_id AND
                                            days_ago < ? AND
                                            user_id IN (SELECT user_id FROM profile_users where profile_id = ?) AND
                                            user_id NOT IN (SELECT user_id FROM user_blacklist)
            JOIN (SELECT SUM(weight * count) AS total_score
                  FROM event_weights
                    JOIN user_event_counts
                      ON user_event_counts.event_id = event_weights.event_id AND
                        days_ago < ? AND
                        user_id IN (SELECT user_id FROM profile_users where profile_id = ?) AND
                        user_id NOT IN (SELECT user_id FROM user_blacklist)
                  WHERE profile_id = ?) totals
          WHERE profile_id = ?
          GROUP BY 1, weight
          ORDER BY `#{escape(by)}` #{escape(order)};
        ].squish, lookback, profile_id, lookback, profile_id, profile_id, profile_id
      ).to_a
    end

    # Returns the days ago and average score for the previous 90 days
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data_9814')
    # > connection.score_over_time(score.id, lookback: 7)
    # => [
    #      {
    #        'days_ago' => 0,
    #        'avg_score' => 0.28740920096852346
    #      },
    #      {
    #        'days_ago' => 1,
    #        'avg_score' => 0.27805027590435344
    #      },
    #      ...
    #    ]
    # ```
    def score_over_time(profile_id, lookback: 7)
      query(%[
        SELECT ? profile_id, days_ago, AVG(score) AS avg_score, SUM(score) AS total_score
        FROM (
          SELECT
            user_id,
            days.days_ago,
            1 - EXP(SUM(score) * (SELECT -lambda FROM score_parameters
                                  WHERE duration = ?
                                  AND profile_id = ?)) AS score
          FROM over_time_reporting_days days
          INNER JOIN (
            SELECT
              user_id,
              days_ago,
              SUM(count * weight) AS score
            FROM profile_users
            INNER JOIN user_event_counts USING (user_id)
            INNER JOIN event_weights
               ON event_weights.profile_id = ?
              AND user_event_counts.event_id = event_weights.event_id
            WHERE profile_users.profile_id = ?
            GROUP BY user_id, days_ago
            HAVING score > 0
          ) scores ON scores.days_ago >= days.days_ago AND scores.days_ago - days.days_ago < ?
          WHERE days.days_ago <= (SELECT MAX(days_ago) FROM over_time_reporting_days) - ?
          GROUP BY user_id, days.days_ago
        ) scores
        WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
        GROUP BY days_ago
        ORDER BY days_ago
      ].squish, profile_id, lookback, profile_id, profile_id, profile_id, lookback, lookback)
    end

    def event_weights(profile_id)
      query(%[
        SELECT id, name, weight
        FROM event_weights
        JOIN events ON event_weights.event_id = events.id
        WHERE profile_id = ?;
      ].squish, profile_id).to_a
    end
  end
end
