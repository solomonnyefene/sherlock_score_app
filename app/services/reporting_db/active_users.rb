module ReportingDB
  class ActiveUsers < ReportingDB::Base
    # Returns the email, score, and occurrence counts of each weighted event for
    # all active users
    #
    # ```
    # > ReportingDB::ActiveUsers.all(lookback: 7, product: Product.last)
    # => [
    #      {
    #        "id" => 41046455,
    #        "email" => "shantaperera87@gmail.com",
    #        "user_id" => 41046455,
    #        "score" => 100.0,
    #        "ran report" => 0.0,                    # weighted event 1 occurrences
    #        "populations - viewed create" => 0.1e1, # weighted event 2 occurrences
    #        ...
    #      },
    #      ...
    #    ]
    # ```
    def self.all(lookback: 7, by: 'score', order: 'DESC', limit: 50, offset: 0, product:)
      db = database_for(product)
      event_map = weighted_event_map_for(product)
      cases = event_map.map do |id, name|
        ", SUM(CASE WHEN ues.event_id = #{id} THEN ues.count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT scores.user_id AS id, utrv.last_value AS email, scores.*
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST(SUM(ues.score), 1) * 100, 1) AS score
            #{cases.join(' ')}
          FROM #{db}.user_event_scores AS ues
          WHERE ues.days_ago < ?
          GROUP BY ues.user_id
        ) AS scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
        ORDER BY scores.`#{escape(by)}` #{order}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, limit, offset).to_a
    end

    # Returns a count of the total number of active users
    #
    # ```
    # > ReportingDB::ActiveUsers.count(lookback: 7, product: Product.last)
    # => 767
    # ```
    def self.count(lookback: 7, product:)
      query(%[
        SELECT COUNT(user_id)
        FROM #{database_for(product)}.current_user_scores_#{lookback}d
      ].squish).first.values.first
    end

    # Counts the total number of active users between some score (min, max)
    #
    # ```
    # > ReportingDB::ActiveUsers.count_between_score_range(
    #     score_min: 0.01,
    #     score_max: 0.5,
    #     lookback: 7,
    #     product: Product.last
    #   )
    # => 596
    # ```
    def self.count_between_score_range(score_min:, score_max:, lookback: 7, product:)
      query(%[
        SELECT COUNT(user_id)
        FROM #{database_for(product)}.current_user_scores_#{lookback}d
        WHERE score > ? AND score < ?
      ].squish, score_min, score_max).first.values.first
    end

    # Returns the email and score for the top active users by score
    #
    # ```
    # > ReportingDB::ActiveUsers.count(lookback: 7, product: Product.last)
    # => [
    #      { "last_value" => "sebastien.bellotto@digimind.com", "score" => 1.0 },
    #      ...
    #    ]
    # ```
    def self.top(limit, lookback: 7, product:)
      where(limit: limit, offset: 0, order: 'DESC', lookback: lookback, product: product)
    end

    def self.where(limit: 20, offset: 0, order: 'DESC', lookback: 7, product:)
      db = database_for(product)

      query(%[
        SELECT utrvs.last_value, score_table.score
        FROM #{db}.current_user_scores_#{lookback}d AS score_table
          JOIN #{db}.user_traits_resolved_values AS utrvs
          ON utrvs.user_id = score_table.user_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'email'
          )
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    # Returns a list of email, score, and city for all active users
    #
    # ```
    # > ReportingDB::ActiveUsers.tenure(lookback: 7, product: Product.last)
    # => [
    #      {
    #        'email' => 'sebastien.bellotto@digimind.com',
    #        'city' => 'Paris',
    #        'score' => 1.0
    #      },
    #      ...
    #    ]
    # ```
    #
    # TODO: Replace city_trait with signup_trait once that trait becomes available
    # TODO: Can we condense the two JOINs with an OR?
    def self.tenure(limit: 1000, offset: 0, order: 'DESC', lookback: 7, product:)
      db = database_for(product)

      query(%[
        SELECT email_trait.last_value as email, city_trait.last_value as city, score_table.score
        FROM #{db}.current_user_scores_#{lookback}d AS score_table
          JOIN #{db}.user_traits_resolved_values AS email_trait
          ON email_trait.user_id = score_table.user_id
          AND email_trait.trait_id = (
            SELECT id FROM #{db}.traits WHERE name = 'email'
          )
          JOIN #{db}.user_traits_resolved_values AS city_trait
          ON city_trait.user_id = score_table.user_id
          AND city_trait.trait_id = (
            SELECT id FROM #{db}.traits WHERE name = 'city'
          )
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    # Returns a mapping of event id to event name for weighted events
    #
    # ```
    # ReportingDB::ActiveUsers.event_map_for(Product.last)
    # => {
    #      3371 => 'ran report',
    #      3592 => 'populations - viewed create',
    #      ...
    #    }
    # ```
    def self.weighted_event_map_for(product)
      db = database_for(product)

      execute(%[
        SELECT id, name
        FROM #{db}.events
        WHERE id IN (SELECT event_id FROM #{db}.event_weights)
      ].squish, as: :array).to_h
    end
  end
end
