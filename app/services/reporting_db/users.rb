module ReportingDB
  class Users < ReportingDB::Base
    def self.all(events:, quantile_score:, lookback:, limit: 50, offset: 0, sort_by: 'score', sort_direction: 'DESC')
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

      query(%(
        SELECT
          scores.user_id as id,
          utrv.last_value as email,
          scores.score as score,
          #{selects.join(', ')}
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST( SUM(ues.score) / ?, 1) * 100, 1) AS score,
            #{sums.join(', ')}
          FROM user_event_scores ues
          WHERE ues.days_ago < ?
          GROUP BY ues.user_id
          ORDER BY #{escape(sort_by)} #{escape(sort_direction)}
          ) as scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
            AND utrv.trait_name = 'email'
        ORDER BY #{escape(sort_by)} #{escape(sort_direction)}
        LIMIT #{escape(limit)} OFFSET #{escape(offset)};
      ).squish,
      quantile_score,
      lookback,
      )
    end

    def self.between_score_range(score_min:, score_max:, events:, quantile_score:, lookback: 7, limit: 50, offset: 0, sort_by: 'score', sort_direction: 'DESC')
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

      query(%(
        SELECT
          scores.user_id as id,
          utrv.last_value as email,
          scores.score as score,
          #{selects.join(', ')}
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST( SUM(ues.score) / #{escape(quantile_score)}, 1) * 100, 1) AS score,
            #{sums.join(', ')}
          FROM user_event_scores ues
          WHERE ues.days_ago < ?
          GROUP BY ues.user_id
          ORDER BY `#{escape(sort_by)}` #{escape(sort_direction)}
        ) as scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
            AND utrv.trait_name = 'email'
        WHERE score >= ?
          AND score <= ?
        ORDER BY `#{escape(sort_by)}` #{escape(sort_direction)}
        LIMIT #{escape(limit)} OFFSET #{escape(offset)};
      ).squish, lookback, score_min, score_max)
    end
  end
end
