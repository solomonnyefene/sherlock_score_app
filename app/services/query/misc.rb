# A dumping ground for queries that either haven't been ported from the
# legacy layer, or that don't belong anywhere else
module Query
  class Misc
    include Snippets

    attr_reader :timezone

    PROFILE_TABLES = %w[
      event_weights
      profile_users
      segment_current_users
      segment_current_groups
      user_calculations
      user_calculations_over_time
    ].freeze

    def initialize(connection, timezone:, **_)
      @connection = connection
      @timezone = timezone
    end

    def delete_score(profile_id)
      @connection.transaction do
        PROFILE_TABLES.each do |table|
          @connection.query("DELETE FROM #{table} WHERE profile_id = ?", profile_id)
        end
      end
    end

    def has_data?
      # note: there can't be traits/events/counts without there first being users/groups
      @connection.query(%(
        SELECT id FROM (
          (SELECT id FROM users LIMIT 1) UNION ALL
          (SELECT id FROM groups LIMIT 1)
        ) x
        LIMIT 1
      )).any?
    end

    def blacklist_user(user_id)
      @connection.query('INSERT IGNORE INTO user_blacklist(user_id) VALUES (?)', user_id)
    end

    def whitelist_user(user_id)
      @connection.query('DELETE FROM user_blacklist WHERE user_id = ?', user_id)
    end

    def blacklist_group(group_id)
      @connection.query('INSERT IGNORE INTO group_blacklist (group_id) VALUES (?)', group_id)
    end

    def whitelist_group(group_id)
      @connection.query('DELETE FROM group_blacklist WHERE group_id = ?', group_id)
    end

    def count_all_users_within_lookback(lookback: 7)
      @connection.query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_event_counts_by_day
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
      ], lookback).first.values.first
    end

    def score_over_time_for_user(profile_id, user_id)
      @connection.query(%(
        SELECT
          #{today} - days_since_epoch AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
        ORDER BY 1
      ), profile_id, user_id).to_a
    end

    def score_over_time_for_account(profile_id, group_id)
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          users.active_users,
          groups.score
        FROM (
          SELECT
            days_since_epoch,
            CAST(SUM(active) AS UNSIGNED) AS active_users
          FROM user_calculations_over_time
          INNER JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND group_id = ?
            AND user_id NOT IN (#{blacklisted_users})
          GROUP BY 1
        ) users LEFT JOIN (
          SELECT
            days_since_epoch,
            score
          FROM group_calculations_over_time
          WHERE profile_id = ?
            AND group_id = ?
        ) groups USING (days_since_epoch)
        ORDER BY 1
      ], profile_id, group_id, profile_id, group_id).to_a
    end

    def score_over_time(profile_id)
      # FIXME: a group should not be considered active if all of its (active) users are blacklisted

      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          users.avg_score,
          users.total_score,
          users.active_users,
          groups.active_groups
        FROM (
          SELECT
            days_since_epoch,
            AVG(score) AS avg_score,
            CAST(SUM(raw_score) AS UNSIGNED) AS total_score,
            CAST(SUM(active) AS UNSIGNED) AS active_users
          FROM user_calculations_over_time
          WHERE profile_id = ?
            AND user_id NOT IN (#{blacklisted_users})
            AND user_id NOT IN (#{blacklisted_group_users})
          GROUP BY 1
        ) users LEFT JOIN (
          SELECT
            days_since_epoch,
            CAST(SUM(active) AS UNSIGNED) AS active_groups
          FROM group_calculations_over_time
          WHERE profile_id = ?
            AND group_id NOT IN (#{blacklisted_groups})
          GROUP BY 1
        ) groups USING (days_since_epoch)
        ORDER BY 1
      ], profile_id, profile_id).to_a
    end

    def over_time_for_event(event_id:, profile_id:)
      # FIXME: check for off-by-one error
      # FIXME: review whether counts for today should be included

      @connection.query(%[
        SELECT
          weeks_ago,
          CAST(COUNT(DISTINCT(user_id)) AS UNSIGNED) AS person_count,
          CAST(SUM(count) AS UNSIGNED) AS event_count
        FROM (
          SELECT
            user_id,
            FLOOR((#{today} - days_since_epoch - 1) / 7) AS weeks_ago,
            SUM(count) AS count
            FROM user_event_counts_by_day
            WHERE event_id = ?
              AND days_since_epoch < #{today}
            GROUP BY 1, 2
        ) event_counts
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{blacklisted_users})
          AND user_id NOT IN (#{blacklisted_group_users})
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC
      ], event_id, profile_id).to_a
    end

    def segment_account_info(profile_id)
      # FIXME: omit groups where all of the users are blacklisted?
      @connection.query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_groups
        WHERE group_id NOT IN (#{blacklisted_groups})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    def segment_user_info(profile_id)
      @connection.query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_users
        WHERE user_id NOT IN (#{blacklisted_users})
          AND user_id NOT IN (#{blacklisted_group_users})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    # Public: Calculate the adoption rate of an event aggregated over the entire
    #         lookback period.
    #
    # Returns Float
    def event_adoption_rate_for_lookback(event_id:, lookback:, score_id:)
      results = @connection.query(%[
        SELECT
          IFNULL(adoption_rate, 0) * 100 adoption_rate,
          IFNULL(((adoption_rate - last_period_rate) / last_period_rate) * 100, 100) adoption_rate_growth
        FROM (
          SELECT
            IFNULL(user_adoption / active_users, 0.0) adoption_rate,
            IFNULL((
              SELECT
                COUNT(DISTINCT CASE WHEN event_id = ? THEN user_id END) / COUNT(DISTINCT user_id) active_users
              FROM (
                SELECT event_id, user_id
                FROM user_event_counts_by_day
                INNER JOIN profile_users USING (user_id)
                WHERE profile_id = ?
                  AND days_since_epoch BETWEEN (? - ? - ?) AND ? - ?
                  AND user_id NOT IN (#{blacklisted_users})
              ) users_by_event
            ), 0.0) last_period_rate
          FROM (
            SELECT
              COUNT(DISTINCT CASE WHEN event_id = ? THEN user_id END) user_adoption,
              COUNT(DISTINCT user_id) active_users
            FROM (
              SELECT event_id, user_id
              FROM user_event_counts_by_day
              INNER JOIN profile_users USING (user_id)
              WHERE profile_id = ?
                AND days_since_epoch BETWEEN (? - ?) AND ?
                AND user_id NOT IN (#{blacklisted_users})
            ) users_by_event
          ) calculations_over_time
          ORDER BY 1
        ) rate
      ],
          event_id, score_id, today, lookback, lookback, today, lookback,
          event_id, score_id, today, lookback, today).to_a
      results.first
    end

    def event_adoption_rate_over_time(profile_id, event_id, lookback, adoption_lookback)
      # For each day over the previous `lookback` days, we count the number of users and groups that did the event
      # in the `adoption_lookback` days prior to that day. We then divide this by the number of users and groups
      # that did ANY event in the same period to get the adoption rate.
      #
      # The `adoption_lookback` is a sliding window that refers to full previous calendar days, so if one of the
      # buckets represents Monday and the `adoption_lookback` is 3 we would count the number of users and groups
      # that did the event on Friday, Saturday and Sunday. To do this in SQL we cross join to an ephemeral table
      # (`adoption_days`). The CASE WHEN is there because the final bucket (today) is a special case. With the
      # scheme above, we would never be including data for today, because today's bucket would only consider
      # events on previous calendar days. Instead, we have a special case for the final bucket: it considers
      # data from the previous `adoption_lookback` calendar days AND data from today (this is what the
      # `in_sliding_window` predicate handles).
      #
      # FIXME: merge this into app/services/query/events_over_time.rb
      #
      # Ideally these calculations would be added to the app/services/query/events_over_time.rb query,
      # however the days in the output are a superset of the days in the output of the events_over_time query
      # (as it stands). MySQL doesn't support FULL OUTER JOINs and so it's awkward to incorporate this data.

      adoption_days = Array.new(lookback + adoption_lookback + 1) { |i| "SELECT #{i} days_ago" }

      in_sliding_window = %(
        (
          (days_ago = 0 AND days_since_epoch = ?) OR
          (? - days_since_epoch - days_ago BETWEEN 1 AND ?)
        )
      )

      @connection.query(%[
        SELECT
          calculations_over_time.*,
          IFNULL(user_adoption / active_users, 0.0) user_adoption_rate,
          IFNULL(group_adoption / active_groups, 0.0) group_adoption_rate
        FROM (
          SELECT
            days_ago,
            COUNT(DISTINCT CASE WHEN #{in_sliding_window} AND event_id = ? THEN user_id END) user_adoption,
            COUNT(DISTINCT CASE WHEN #{in_sliding_window} AND event_id = ? THEN group_id END) group_adoption,
            COUNT(DISTINCT CASE WHEN #{in_sliding_window} THEN user_id END) active_users,
            COUNT(DISTINCT CASE WHEN #{in_sliding_window} THEN group_id END) active_groups
          FROM (#{adoption_days.join(' UNION ALL ')}) adoption_days
          INNER JOIN (
            SELECT
              days_since_epoch,
              event_id,
              user_id,
              group_id
            FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            LEFT JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              AND user_id NOT IN (#{blacklisted_users})
              AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
          ) users_and_groups_by_event ON ? - days_since_epoch - days_ago BETWEEN 0 AND ?
          GROUP BY 1
        ) calculations_over_time
        ORDER BY 1

      ], today, today, adoption_lookback, event_id, today, today, adoption_lookback, event_id,
        today, today, adoption_lookback, today, today, adoption_lookback,
        profile_id, today, adoption_lookback).map do |row|

        # The client returns a BigDecimal which is rendered as a string when serializing to JSON.
        # Just convert to a float here, as we will eventually render a percentage with one or zero
        # decimal places; we don't care about precision
        row['user_adoption_rate'] = row['user_adoption_rate'].to_f
        row['group_adoption_rate'] = row['group_adoption_rate'].to_f
        row
      end
    end
  end
end
