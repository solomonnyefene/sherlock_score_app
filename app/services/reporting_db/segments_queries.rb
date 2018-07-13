module ReportingDB
  # Methods in the Segments module pertain to querying information about
  # segments, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module SegmentsQueries
    def subjects_in_segment(scope, sql)
      query(sql).map { |result| result[scope === "user" ? "user_id" : "group_id"] }
    end

    def segment_subjects(scope:, **args)
      puts scope
      if scope == "account"
        segment_accounts(**args)
      else
        segment_users(**args)
      end
    end


    def segment_subject_summary(scope:, **args)
      if scope == "account"
        segment_account_summary(**args)
      else
        segment_user_summary(**args)
      end
    end

    def segment_user_summary(profile_id:, segment_id:, lookback:)
      query(%[
        SELECT COUNT(user_id) as count,
          AVG(score_today) as average_score
        FROM segment_current_users
        LEFT JOIN current_user_score_trends_#{lookback}d USING (profile_id, user_id)
        WHERE profile_id = ? AND segment_id = ?;
      ].squish, profile_id, segment_id).to_a.first
    end

    def segment_users(profile_id:, segment_id:, lookback:, limit:, offset:, order:, by:)
      puts profile_id
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(CASE WHEN score_events.event_id = #{id} THEN score_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          segment_current_users.user_id AS id,
          segment_current_users.user_id AS user_id,
          user_traits_resolved_values.last_value AS email,
          current_user_score_trends_#{lookback}d.score_today as score,
          current_user_score_trends_#{lookback}d.score_yesterday,
          current_user_score_trends_#{lookback}d.score_#{lookback}d_ago as score_last_period,
          (current_user_score_trends_#{lookback}d.score_today - current_user_score_trends_#{lookback}d.score_#{lookback}d_ago) as score_change
          #{cases.join(' ')}
        FROM segment_current_users
        LEFT JOIN current_user_score_trends_#{lookback}d USING (profile_id, user_id)
        LEFT JOIN user_traits_resolved_values USING (user_id)
        LEFT JOIN current_user_score_events_#{lookback}d score_events USING (profile_id, user_id)
        WHERE segment_current_users.profile_id = ? AND segment_id = ? AND user_traits_resolved_values.trait_name = 'email'
        GROUP BY 1, 2, 3, 4, 5, 6, 7
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?;
      ].squish, profile_id, segment_id, limit, offset).to_a
    end

    def segment_account_summary(profile_id:, segment_id:, lookback:)
      query(%[
        SELECT COUNT(group_id) as count,
          AVG(score_today) as average_score
        FROM segment_current_groups
        LEFT JOIN current_group_score_trends_#{lookback}d USING (profile_id, group_id)
        WHERE profile_id = ? AND segment_id = ?;
      ].squish, profile_id, segment_id).to_a.first
    end

    def segment_accounts(profile_id:, segment_id:, lookback:, limit:, offset:, order:, by:)
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(CASE WHEN current_user_score_events_#{lookback}d.event_id = #{id} THEN current_user_score_events_#{lookback}d.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          segment_current_groups.group_id as id,
          segment_current_groups.group_id as group_id,
          group_traits_resolved_values.last_value AS name,
          current_group_score_trends_#{lookback}d.score_today as score,
          current_group_score_trends_#{lookback}d.score_yesterday,
          current_group_score_trends_#{lookback}d.score_#{lookback}d_ago as score_last_period,
          (current_group_score_trends_#{lookback}d.score_today - current_group_score_trends_#{lookback}d.score_#{lookback}d_ago) as score_change
          #{cases.join(' ')}
        FROM segment_current_groups
        LEFT JOIN current_group_score_trends_#{lookback}d USING (profile_id, group_id)
        LEFT JOIN group_traits_resolved_values USING (group_id)
        LEFT JOIN user_groups USING (group_id)
        LEFT JOIN current_user_score_events_#{lookback}d USING (profile_id, user_id)
        WHERE segment_current_groups.profile_id = ? AND segment_id = ?
          AND group_traits_resolved_values.trait_name = "name"
        GROUP BY 1, 2, 3, 4, 5, 6, 7
        ORDER BY `#{escape(by)}` #{escape(order)}, name DESC
        LIMIT ?
        OFFSET ?;
      ].squish, profile_id, segment_id, limit, offset).to_a
    end

    # TODO: Merge find custom and find default queries into one.
    def find_custom_user_segment(users:, **params)
      return [] if users.empty?
      find_segment(where: "WHERE emails.user_id IN (#{escape(users.join(', '))})", **params)
    end

    def find_custom_account_segment(profile_id: ,accounts:, lookback: 7, limit: 50, offset: 0, by: 'score', order: 'DESC')
      return [] if accounts.empty?
      selects = weighted_event_map(profile_id).map do |id, name|
        ", breakdown.`#{escape(name)}`"
      end
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(CASE WHEN score_events.event_id = #{id} THEN score_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
        traits.group_id as id,
        traits.last_value AS name,
        scores.score,
        scores.score_yesterday,
        scores.score_last_period,
        scores.score_change
        #{selects.join(' ')}
      FROM group_traits_resolved_values AS traits
      LEFT JOIN (
        SELECT
          scores.score_today as score,
          scores.score_yesterday,
          scores.score_#{lookback}d_ago as score_last_period,
          (scores.score_today - scores.score_#{lookback}d_ago) as score_change,
          scores.group_id
        FROM current_group_score_trends_#{lookback}d scores
        WHERE scores.group_id IN (#{escape(accounts.join(', '))})
        AND profile_id = ?
      ) AS scores
      ON traits.group_id = scores.group_id
      LEFT JOIN (
        SELECT
          group_id
          #{cases.join(' ')}
        FROM user_groups ug
        LEFT JOIN current_user_score_events_#{lookback}d AS score_events
          USING (user_id)
        JOIN events
          ON events.id = event_id
        WHERE ug.group_id IN (#{escape(accounts.join(', '))})
        AND profile_id = ?
        GROUP BY group_id
      ) as breakdown
      ON traits.group_id = breakdown.group_id
      WHERE traits.group_id IN (#{escape(accounts.join(', '))})
      AND traits.trait_name = "name"
      ORDER BY `#{escape(by)}` #{escape(order)}, name DESC
      LIMIT ?
      OFFSET ?;
      ].squish, profile_id, profile_id, limit, offset).to_a
    end

    def summarize_custom_user_segment(profile_id:, users: [], lookback: 7)
      return { "count" => 0, "average_score" => 0 } if users.empty?

      query(%[
        SELECT
          COUNT(DISTINCT(id)) AS count,
          AVG(score) AS average_score
        FROM users
        LEFT JOIN current_user_scores_#{lookback}d scores
          ON users.id = scores.user_id
        WHERE id IN (#{escape(users.join(', '))})
        AND profile_id = ?
      ].squish, profile_id).to_a.first
    end

    def summarize_custom_account_segment(accounts: [], lookback: 7)
      return { "count" => 0, "average_score" => 0 } if accounts.empty?

      query(%[
        SELECT
          COUNT(DISTINCT(id)) AS count,
          AVG(score) AS average_score
        FROM groups
        LEFT JOIN current_group_scores_#{lookback}d scores
          ON groups.id = scores.group_id
        WHERE id IN (#{escape(accounts.join(', '))})
      ].squish).to_a.first
    end

    def segments_by_user(user_id, profile_id)
      query(%[
        SELECT *
        FROM users_segments
        WHERE user_id = ?
        AND profile_id = ?
      ].squish, user_id, profile_id).to_a
    end

    def preview_user_segment(profile_id:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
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
            SELECT id FROM traits WHERE name = 'email' AND scope = "user"
          )
        WHERE score_table.user_id IN (#{escape(subjects.join(', '))})
        AND profile_id = ?
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, limit, offset).to_a
    end

    def preview_account_segment(profile_id:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          score_table.group_id as id,
          utrvs.last_value as group_name,
          score_table.score_today as score,
          score_table.score_yesterday as score_yesterday,
          score_table.score_#{lookback}d_ago as score_last_period,
          (score_table.score_today - score_table.score_#{lookback}d_ago) as score_change
        FROM current_group_score_trends_#{lookback}d AS score_table
          JOIN group_traits_resolved_values AS utrvs
          ON utrvs.group_id = score_table.group_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'name' AND scope = "group"
          )
        WHERE score_table.group_id IN (#{escape(subjects.join(', '))})
            AND profile_id = ?
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, limit, offset).to_a
    end

    private

    def find_segment(profile_id:, where:, lookback: 7, limit: 50, offset: 0, by: 'score', order: 'DESC')
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(CASE WHEN score_events.event_id = #{id} THEN score_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT breakdown.*,
          emails.user_id as id,
          emails.user_id as user_id,
          emails.last_value AS email
        FROM user_traits_resolved_values AS emails
        LEFT JOIN (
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
          WHERE score_events.profile_id = ? AND scores.profile_id = ?
          GROUP BY 1,2,3,4,5
        ) AS breakdown
        ON emails.user_id = breakdown.user_id
        #{where}
        AND emails.trait_name = 'email'
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?;
      ].squish, profile_id, profile_id, limit, offset).to_a
    end

  end
end
