module ReportingDB
  module ScoresQueries
    include Snippets

    def score_quantiles(profile_id, bins: 4, **_options)
      query(
        %[
          SELECT
            CAST(CEIL(score * #{escape(bins)}) AS UNSIGNED) AS bucket,
            COUNT(*) AS count
          FROM user_calculations
          WHERE user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            AND profile_id = ?
            AND score > 0
          GROUP BY 1
          ORDER BY bucket DESC
        ], profile_id
      ).to_a
    end

    def score_breakdown(profile_id, lookback: 7, by: 'percentage_of_total_score', order: 'DESC')
      # FIXME: raw_score is eventually consistent but counts are not, so percentage_of_total_score might go over 100%

      query(
        %[
          SELECT
            e.id,
            name,
            weight,
            CAST(IFNULL(counts, 0) AS UNSIGNED) counts,
            CAST(IFNULL(counts * weight, 0) AS UNSIGNED) event_score,
            IFNULL(counts * weight * 100 / (
              SELECT SUM(raw_score)
              FROM user_calculations
              WHERE profile_id = ?
                AND user_id NOT IN (#{BLACKLISTED_USERS})
                AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            ), 0) AS percentage_of_total_score
          FROM event_weights w
          INNER JOIN events e ON e.id = w.event_id
          LEFT JOIN (
            SELECT
              event_id AS id,
              SUM(count) AS counts
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ?
              AND days_since_epoch < #{today}
              AND profile_id = ?
              AND user_id NOT IN (#{BLACKLISTED_USERS})
              AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            GROUP BY event_id
          ) stats USING (id)
          WHERE profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}, weight DESC
        ], profile_id, lookback, profile_id, profile_id
      ).to_a
    end

    def score_over_time(profile_id, **_options)
      # FIXME: check for off-by-one error
      # FIXME: should the average score only consider active users? i.e. AVG(IF(score > 0, score, NULL))
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          AVG(score) AS avg_score,
          SUM(score) AS total_score,
          CAST(SUM(IF(raw_score > 0, 1, 0)) AS UNSIGNED) AS active_users,
          COUNT(DISTINCT CASE WHEN raw_score > 0 THEN group_id ELSE NULL END) AS active_groups
        FROM user_calculations_over_time
        LEFT JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND days_since_epoch < #{today}
        GROUP BY days_ago
        ORDER BY days_ago
      ], profile_id).to_a
    end

    def event_weights(profile_id)
      query(%[
        SELECT id, name, weight
        FROM event_weights
        JOIN events ON event_weights.event_id = events.id
        WHERE profile_id = ?
      ], profile_id).to_a
    end
  end
end
