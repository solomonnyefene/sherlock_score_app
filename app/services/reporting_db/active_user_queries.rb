module ReportingDB
  # Methods in the ActiveUser module pertain to querying information about a
  # single active user, and so the methods here are grouped by domain primarily
  # for organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module ActiveUserQueries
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
          name,
          first_value as firstValue,
          last_value as lastValue
        FROM user_traits_resolved_values
        JOIN traits t ON t.id = trait_id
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
    #        'event_count' => 2,
    #        'user_raw_score' => 8.0
    #      },
    #      ...
    #    ]
    # ```
    def event_breakdown_for_user(user_id, lookback:)
      query(%[
        SELECT weights.event_id, events.name, weight, event_count, raw_score AS user_raw_score
        FROM event_weights AS weights
          LEFT JOIN current_user_score_events_#{lookback}d AS user_events
          ON user_events.event_id = weights.event_id AND
             user_events.user_id = ?
          LEFT JOIN current_user_scores_7d AS scores USING (user_id)
          INNER JOIN events ON events.id = weights.event_id
      ].squish, user_id)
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
    def score_over_time_for_user(user_id, lookback: 7)
      query('CALL user_scores_over_time(?, ?)', user_id, lookback)
    end
  end
end
