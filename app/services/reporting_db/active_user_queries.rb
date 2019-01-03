module ReportingDB
  module ActiveUserQueries
    include Snippets

    def user_group(user_id)
      query(%[
        SELECT group_id
        FROM user_groups
        WHERE user_id = ?
        LIMIT 1
      ], user_id).first.try(:[], 'group_id')
    end

    def user_first_seen(user_id)
      query(%[
        SELECT #{tenure_expr('last_value')} as first_seen
        FROM user_traits_with_values
        WHERE user_id = ? AND trait_name = '#{CREATED_AT_TRAIT}'
      ], user_id).first.try(:[], 'first_seen')
    end

    def user_last_seen(user_id, profile_id)
      # FIXME: should this be scoped to a profile? or should it look at any event occurrence?
      query(%[
        SELECT #{last_active_expr} AS last_seen
        FROM user_event_counts_by_day
        INNER JOIN event_weights USING (event_id)
        WHERE user_id = ? AND profile_id = ?
      ], user_id, profile_id).first.try(:[], 'last_seen')
    end

    def active_user(profile_id, user_id)
      # FIXME: should scores be coerced to zero?
      query(%[
        SELECT
          users.id,
          tracking_id,
          score,
          score_yesterday,
          score_last_period,
          score_change,
          utv.last_value AS email
        FROM users
        LEFT JOIN user_calculations ON user_id = id AND profile_id = ?
        LEFT JOIN user_traits_with_values utv ON id = utv.user_id AND trait_name = 'email'
        WHERE id = ?
      ], profile_id, user_id).first
    end

    def traits_for_user(user_id)
      query(%[
        SELECT
          trait_name name,
          last_value value
        FROM user_traits_with_values
        WHERE user_id = ?
      ], user_id).to_a
    end

    def event_breakdown_for_user(profile_id, user_id, lookback: 7, order: 'DESC', by: 'event_score', limit: 1000, offset: 0)
      lookback = lookback.to_i
      breakdown = if lookback == -1
        query(%[
          SELECT
            events.id,
            events.name,
            IFNULL(weight, 0) AS weight,
            CAST(counts AS UNSIGNED) counts,
            IFNULL(counts * weight, 0) AS event_score,
            IFNULL(
              100 * counts * weight / (
                SELECT SUM(count * weight)
                FROM user_event_counts_all_time
                INNER JOIN event_weights USING (event_id)
                WHERE profile_id = ?
                  AND user_id = ?
              ),
              0.0
            ) AS percentage_of_total_score
          FROM (
            SELECT
              event_id AS id,
              count AS counts
            FROM user_event_counts_all_time
            WHERE user_id = ?
          ) AS uec
          INNER JOIN events USING (id)
          LEFT JOIN event_weights AS weights ON events.id = weights.event_id AND profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}, events.name
          LIMIT ?
          OFFSET ?
        ], profile_id, user_id, user_id, profile_id, limit, offset).to_a
      else
        today_filter = "AND days_since_epoch < #{today}" if lookback > 0

        query(%[
          SELECT
            events.id,
            events.name,
            IFNULL(weight, 0) AS weight,
            CAST(counts AS UNSIGNED) counts,
            IFNULL(counts * weight, 0) AS event_score,
            IFNULL(
              100 * counts * weight / (
                SELECT SUM(count * weight)
                FROM user_event_counts_by_day
                INNER JOIN event_weights USING (event_id)
                WHERE days_since_epoch >= #{today} - ?
                  #{today_filter}
                  AND profile_id = ?
                  AND user_id = ?
              ),
              0.0
            ) AS percentage_of_total_score
          FROM (
            SELECT
              event_id AS id,
              SUM(count) AS counts
            FROM user_event_counts_by_day
            WHERE days_since_epoch >= #{today} - ?
              #{today_filter}
              AND user_id = ?
            GROUP BY event_id
          ) AS uec
          INNER JOIN events USING (id)
          LEFT JOIN event_weights AS weights ON events.id = weights.event_id AND profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}, events.name
          LIMIT ?
          OFFSET ?
        ], lookback, profile_id, user_id, lookback, user_id, profile_id, limit, offset).to_a
      end
    end

    def score_over_time_for_user(profile_id, user_id, lookback: 7)
      # FIXME: check for off-by-one error
      # FIXME: test me!
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
          AND days_since_epoch < #{today}
        ORDER BY 1
      ], profile_id, user_id).to_a
    end
  end
end
