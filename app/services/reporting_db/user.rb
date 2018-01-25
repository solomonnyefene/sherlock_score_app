module ReportingDB
  class User < ReportingDB::Base
    # Returns first and last values for a user's traits:
    #   campaign_name, campaign_medium, site_referrer, url, device_type, channel,
    #   channel_source, device_category, screen_resolution, operating_system,
    #   operating_system_version, browser, browser_version, city, region,
    #   country, continent, email, customer_id
    #
    # ```
    # > ReportingDB::User.traits(33199394, product: Product.last).to_a
    # => [
    #      {
    #        'name' => 'campaign_medium',
    #        'firstValue' => 'paid',
    #        'lastValue' => 'paid'
    #      },
    #      ...
    #    ]
    # ```
    def self.traits(user_id, product:)
      db = database_for(product)

      query(%[
        SELECT
          name,
          first_value as firstValue,
          last_value as lastValue
        FROM #{db}.user_traits_resolved_values
        JOIN #{db}.traits t ON t.id = trait_id
        WHERE user_id = ?;
      ].squish, user_id)
    end

    # Returns the event ID, event weight, occurrence count, and total raw score
    # for each weighted event
    #
    # ```
    # > ReportingDB::User.event_breakdown(33199394,
    #     lookback: 7,
    #     product: Product.last
    #   ).to_a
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
    def self.event_breakdown(user_id, lookback:, product:)
      db = database_for(product)

      query(%[
        SELECT weights.event_id, #{db}.events.name, weight, event_count, raw_score AS user_raw_score
        FROM #{db}.event_weights AS weights
          LEFT JOIN #{db}.current_user_score_events_#{lookback}d AS user_events
          ON user_events.event_id = weights.event_id AND
             user_events.user_id = ?
          LEFT JOIN #{db}.current_user_scores_7d AS scores USING (user_id)
          INNER JOIN #{db}.events ON #{db}.events.id = weights.event_id
      ].squish, user_id)
    end
  end
end
