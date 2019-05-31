module Query
  class EventsByGroup < ::Query::Query
    protected

    def check
      super
      raise 'missing profile_id' unless profile_id
    end

    def select
      [
        "#{scope}_name",
        "#{scope}_id",
        'events.name',
        'IFNULL(user_event_metrics.count, 0) count',
        'score'
      ]
    end

    def from
      'events'
    end

    def joins
      joins = []
      joins << %(
        LEFT JOIN (
          SELECT
            #{scope}_id,
            #{scope}_name,
            event_id,
            SUM(count) AS count,
            last_seen,
            score,
            weight
          FROM (
            SELECT
              event_weights.*,
              event_counts.*,
              group_calculations.*,
              user_groups.group_id,
              #{scope}_name.value AS #{scope}_name
            FROM (
              SELECT event_id, user_id, SUM(count) AS count
              FROM user_event_counts_by_day INNER JOIN profile_users USING (user_id)
              WHERE profile_users.profile_id = #{profile_id} AND user_id NOT IN (SELECT user_id FROM user_blacklist)
                #{"AND days_since_epoch BETWEEN #{lookback_days_ago} AND #{today}" unless lookback.negative?}
              GROUP BY event_id, user_id
            ) event_counts
              LEFT JOIN (SELECT users.id FROM users) user_list ON user_list.id = user_id
              LEFT JOIN user_groups USING (user_id)
              LEFT JOIN groups ON groups.id = user_groups.group_id
              #{trait_join(scope, trait_name, as: "#{scope}_name")}
              LEFT JOIN (
                SELECT
                  weight,
                  event_id AS weight_event_id,
                  profile_id AS weight_profile_id
                FROM event_weights
              ) event_weights
                ON weight_event_id = event_counts.event_id
                AND weight_profile_id = #{profile_id}
              LEFT JOIN (
                SELECT score, last_seen, group_id AS calculations_group_id, profile_id AS calculations_profile_id FROM group_calculations
              ) group_calculations
                ON calculations_group_id = user_groups.group_id
               AND calculations_profile_id = #{profile_id}
            WHERE (user_groups.group_id IS NULL OR user_groups.group_id NOT IN (SELECT group_id FROM group_blacklist))
          ) user_event_metrics_source
          GROUP BY 1, 2, 3
        ) user_event_metrics ON user_event_metrics.event_id = events.id
      )
      joins
    end

    def lookback
      @options[:lookback]&.to_i || 7
    end

    def lookback_days_ago
      today - lookback
    end

    def order
      ['score DESC']
    end

    def profile_id
      @options[:profile_id]
    end

    def segment_id
      @options[:segment_id]&.to_i
    end

    def scope
      @options[:scope] || :group
    end

    def trait_name
      @options[:trait_name] || 'account_name'
    end

    def where
      clauses = ['weight IS NOT NULL']
      clauses << "group_id IN (SELECT group_id FROM segment_current_groups WHERE segment_id = #{segment_id} AND profile_id = #{profile_id})" if segment_id&.positive?
      clauses << "(IFNULL(score > 0, FALSE) || last_seen = #{today})" if segment_id&.negative?
      clauses
    end
  end
end
