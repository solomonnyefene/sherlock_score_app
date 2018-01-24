module ReportingDB
  class Users < ReportingDB::Base
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_SORT_BY = 'score'.freeze
    DEFAULT_SORT_DIRECTION = 'DESC'.freeze

    def self.all(events:, quantile_score:, lookback: 7, filters: {}, product:)
      db = database_for(product)
      cleaned_filters = clean_filters(filters)
      selects, sums = build_event_cases(events)

      query(%[
        SELECT
          scores.user_id AS id,
          utrv.last_value AS email,
          scores.score AS score,
          #{selects.join(', ')}
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST( SUM(ues.score) / ?, 1) * 100, 1) AS score,
            #{sums.join(', ')}
          FROM #{db}.user_event_scores ues
          WHERE ues.days_ago < ?
          GROUP BY ues.user_id
          ORDER BY #{cleaned_filters[:sort_by]} #{cleaned_filters[:sort_direction]}
          ) AS scores
        JOIN #{db}.user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
            AND utrv.trait_name = 'email'
        ORDER BY #{cleaned_filters[:sort_by]} #{cleaned_filters[:sort_direction]}
        LIMIT #{cleaned_filters[:limit]} OFFSET #{cleaned_filters[:offset]};
      ].squish, quantile_score, lookback)
    end

    def self.between_score_range(score_range:, events:, quantile_score:, lookback: 7, filters: {}, product:)
      db = database_for(product)
      score_min, score_max = score_range
      cleaned_filters = clean_filters(filters)
      selects, sums = build_event_cases(events)

      query(%[
        SELECT
          scores.user_id AS id,
          utrv.last_value AS email,
          scores.score AS score,
          #{selects.join(', ')}
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST(SUM(ues.score) / ?, 1) * 100, 1) AS score,
            #{sums.join(', ')}
          FROM #{db}.user_event_scores ues
          WHERE ues.days_ago < ?
          GROUP BY ues.user_id
          ORDER BY #{cleaned_filters[:sort_by]} #{cleaned_filters[:sort_direction]}
        ) AS scores
        JOIN #{db}.user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
            AND utrv.trait_name = 'email'
        WHERE score > ?
          AND score < ?
        ORDER BY #{cleaned_filters[:sort_by]} #{cleaned_filters[:sort_direction]}
        LIMIT #{cleaned_filters[:limit]} OFFSET #{cleaned_filters[:offset]};
      ].squish, quantile_score, lookback, score_min, score_max)
    end

    def self.build_event_cases(events)
      selects = []
      sums = []

      events.each do |event|
        selects << "scores.`#{escape(event)}`"
        sums << "
          SUM(
            CASE
              WHEN ues.event_id = #{escape(event)}
              THEN ues.count
              ELSE 0
            END
          ) AS `#{escape(event)}`
        "
      end

      [selects, sums]
    end

    def self.clean_filters(filters)
      {
        limit: escape(filters['limit'] || DEFAULT_LIMIT),
        offset: escape(filters['offset'] || DEFAULT_OFFSET),
        sort_by: escape(filters['sort_by'] || DEFAULT_SORT_BY),
        sort_direction: escape(filters['sort_direction'] || DEFAULT_SORT_DIRECTION)
      }
    end
  end
end
