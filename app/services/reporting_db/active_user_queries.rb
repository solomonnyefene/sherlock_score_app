module ReportingDB
  # Methods in the ActiveUser module pertain to querying information about a
  # single active user, and so the methods here are grouped by domain primarily
  # for organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module ActiveUserQueries
    include Snippets

    def user_group(user_id)
      query(%[
        SELECT group_id
        FROM user_groups
        WHERE user_id = ?
        LIMIT 1
      ].squish, user_id).to_a.first.try(:[], 'group_id')
    end

    def user_first_seen(user_id)
      query(%[
        SELECT #{tenure_expr('last_value')} as first_seen
        FROM user_traits_with_values
        WHERE user_id = ? AND trait_name = '#{CREATED_AT_TRAIT}'
      ].squish, user_id).to_a.first.try(:[], 'first_seen')
    end

    def user_last_seen(user_id, profile_id)
      query(%[
        SELECT #{last_active_expr} AS last_seen
        FROM user_event_scores_by_day
        WHERE user_id = ? AND profile_id = ?
      ].squish, user_id, profile_id).to_a.first.try(:[], 'last_seen')
    end

    def active_user(profile_id, user_id, lookback: 7)
      query(%[
        SELECT
          users.id,
          tracking_id,
          score,
          score_yesterday,
          score_last_period,
          score - score_yesterday AS score_change,
          (
            SELECT last_value
            FROM user_traits_with_values
            WHERE trait_name = 'email' AND user_id = ?
          ) AS email
        FROM users
        LEFT JOIN (
          SELECT
            user_id,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - 1} - ? AND
                           days_since_epoch < #{today - 1}, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) user_scores ON users.id = user_scores.user_id
        WHERE id = ?
      ].squish, user_id, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, user_id).to_a.first
    end
    # Returns first and last values for a user's traits:
    #   campaign_name, campaign_medium, site_referrer, url, device_type, channel,
    #   channel_source, device_category, screen_resolution, operating_system,
    #   operating_system_version, browser, browser_version, city, region,
    #   country, continent, email, customer_id
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.traits_for_user(33199394).to_a
    # => [
    #      {
    #        'name' => 'campaign_medium',
    #        'firstValue' => 'paid',
    #        'lastValue' => 'paid'
    #      },
    #      ...
    #    ]
    # ```
    def traits_for_user(user_id)
      query(%[
        SELECT
          trait_name name,
          last_value value
        FROM user_traits_with_values
        WHERE user_id = ?;
      ].squish, user_id)
    end

    # Returns the event ID, event weight, occurrence count, and total raw score
    # for each weighted event
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.event_breakdown_for_user(33199394, lookback: 7).to_a
    # => [
    #      {
    #        'event_id' => 3371,
    #        'name' => 'ran report',
    #        'weight' => 1.0,
    #        'event_count' => 2
    #      },
    #      ...
    #    ]
    # ```
    def event_breakdown_for_user(profile_id, user_id, lookback: 7, order: 'DESC', by: 'event_score', limit: 1000, offset: 0)
      lookback = lookback.to_i
      breakdown = if lookback == -1
        query(%[
          SELECT
            events.id,
            events.name,
            IFNULL(weight, 0) AS weight,
            CAST(counts AS UNSIGNED) counts,
            IFNULL(counts * weight, 0) AS event_score
          FROM (
            SELECT
              event_id AS id,
              count AS counts
            FROM user_event_counts_all_time
            WHERE user_id = ?
          ) AS uec
          INNER JOIN events USING (id)
          LEFT JOIN event_weights AS weights ON events.id = weights.event_id AND profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}
          LIMIT ?
          OFFSET ?
        ].squish, user_id, profile_id, limit, offset).to_a
      else
        today_filter = "AND days_since_epoch < #{today}" if lookback > 0

        query(%[
          SELECT
            events.id,
            events.name,
            IFNULL(weight, 0) AS weight,
            CAST(counts AS UNSIGNED) counts,
            IFNULL(counts * weight, 0) AS event_score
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
          ORDER BY `#{escape(by)}` #{escape(order)}
          LIMIT ?
          OFFSET ?
        ].squish, lookback, user_id, profile_id, limit, offset).to_a
      end
      total_score = breakdown.map { |event| event['event_score'] }.sum
      breakdown.each do |event|
        result = (event['event_score'] / total_score).to_f * 100
        event['percentage_of_total_score'] = result.nan? ? 0 : result
      end
    end

    # Returns the score and the number of days ago for the given lookback
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.score_over_time_for_user(33199394, lookback: 7).to_a
    # => [
    #      { 'days_ago' => 0, 'score' => 0.11428571428571428 },
    #      { 'days_ago' => 1, 'score' => 0.11428571428571428 },
    #      { 'days_ago' => 2, 'score' => 0.11428571428571428 },
    #      ...
    #    ]
    # ```
    def score_over_time_for_user(profile_id, user_id, lookback: 7)
      query(%[
        SELECT
          days.days_ago,
          1 - EXP(SUM(score) * (SELECT -lambda FROM score_parameters
                                WHERE score_parameters.duration = ?
                                AND profile_id = ?)) score
        FROM over_time_reporting_days days
        INNER JOIN (
          SELECT
            #{today} - days_since_epoch - 1 AS days_ago,
            score
          FROM user_event_scores_by_day
          WHERE user_id = ?
            AND profile_id = ?
            AND days_since_epoch < #{today}
        ) scores ON scores.days_ago >= days.days_ago AND scores.days_ago - days.days_ago < ?
        WHERE days.days_ago <= (SELECT MAX(days_ago) FROM over_time_reporting_days) - ?
        GROUP BY 1
        ORDER BY 1
      ].squish, lookback, profile_id, user_id, profile_id, lookback, lookback).to_a
    end
  end
end
