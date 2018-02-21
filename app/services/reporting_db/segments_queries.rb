module ReportingDB
  # Methods in the Segments module pertain to querying information about
  # segments, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module SegmentsQueries
    def segments(lookback: 7, limit: 50, offset: 0, by: 'average_score', order: 'DESC')
      query(%[
        SELECT
          label AS name,
          count(*) AS count,
          ROUND(AVG(score) * 100, 1) AS average_score
        FROM (
          SELECT
            CASE
              WHEN score > 0.00 AND score <= 0.25 THEN "Least Engaged"
              WHEN score > 0.25 AND score <= 0.50 THEN "Passive"
              WHEN score > 0.50 AND score <= 0.75 THEN "Engaged"
              WHEN score > 0.75 AND score <= 1.00 THEN "Most Engaged"
            END AS `label`,
            score
          FROM current_user_scores_#{lookback}d) AS score_with_segment_label
        GROUP BY name
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT ?
        OFFSET ?;
      ].squish, limit, offset).to_a
    end

    # TODO Merge find custom and find default queries into one.
    def find_custom_segment(sql:, users:, lookback: 7, limit: 50, offset: 0, by: 'score', order: 'DESC')
      cases = weighted_event_map.map do |id, name|
        ", SUM(CASE WHEN score_events.event_id = #{id} THEN score_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT breakdown.*,
          emails.user_id as id,
          emails.last_value AS email
        FROM (
          SELECT
            scores.score_today as score,
            scores.score_yesterday,
            scores.score_#{lookback}d_ago as score_last_period,
            (scores.score_today - scores.score_#{lookback}d_ago) as score_change,
            score_events.user_id
            #{cases.join(' ')}
          FROM current_user_score_events_#{lookback}d AS score_events
            JOIN current_user_score_trends_#{lookback}d AS scores
              ON scores.user_id = score_events.user_id
            JOIN events
              ON events.id = event_id
          GROUP BY score_events.user_id
        ) AS breakdown
          JOIN user_traits_resolved_values AS emails
            ON emails.user_id = breakdown.user_id AND
               emails.trait_name = 'email'
        WHERE emails.user_id IN (#{escape(users.join(', '))})
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?;
      ].squish, limit, offset).to_a
    end

    def find_default_segment(index, lookback: 7, limit: 50, offset: 0, by: 'score', order: 'DESC')
      cases = weighted_event_map.map do |id, name|
        ", SUM(CASE WHEN score_events.event_id = #{id} THEN score_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT breakdown.*,
          emails.user_id as id,
          emails.last_value AS email
        FROM (
          SELECT
            scores.score_today as score,
            scores.score_yesterday,
            scores.score_#{lookback}d_ago as score_last_period,
            (scores.score_today - scores.score_#{lookback}d_ago) as score_change,
            score_events.user_id
            #{cases.join(' ')}
          FROM current_user_score_events_#{lookback}d AS score_events
            JOIN current_user_score_trends_#{lookback}d AS scores
              ON scores.user_id = score_events.user_id
            JOIN events
              ON events.id = event_id
          GROUP BY score_events.user_id
        ) AS breakdown
          JOIN user_traits_resolved_values AS emails
            ON emails.user_id = breakdown.user_id AND
               emails.trait_name = 'email'
        WHERE CEIL(breakdown.score * 4) = ?
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?;
      ].squish, index.to_i, limit, offset).to_a
    end

    def users_in_custom_segment(sql)
      query(sql).map { |result| result['user_id'] }
    end

    def preview_segment(users: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          score_table.user_id as id,
          utrvs.last_value as email,
          score_table.score_today as score,
          score_table.score_yesterday as score_yesterday,
          score_table.score_#{lookback}d_ago as score_last_period,
          (score_table.score_today - score_table.score_#{lookback}d_ago) as score_change
        FROM current_user_score_trends_#{lookback}d AS score_table
          JOIN user_traits_resolved_values AS utrvs
          ON utrvs.user_id = score_table.user_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'email'
          )
        WHERE score_table.user_id IN (#{escape(users.join(', '))})
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    def summarize_custom_segment(users: [], lookback: 7)
      query(%[
        SELECT
          COUNT(DISTINCT(user_id)) AS count,
          ROUND(AVG(score) * 100, 1) AS average_score
        FROM current_user_scores_#{lookback}d
        WHERE user_id IN (#{escape(users.join(', '))})
      ].squish).to_a
    end
  end
end
