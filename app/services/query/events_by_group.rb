module Query
  class EventsByGroup < ::Query::Query
    protected

    def check
      super
      raise 'missing profile_id' unless profile_id
    end

    def select
      [
        'group_name',
        'group_id',
        'events.name',
        'IFNULL(user_event_metrics.count, 0) count'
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
            group_id,
            group_name,
            event_id,
            SUM(count) AS count
          FROM (
            SELECT *
            FROM (
              SELECT
                event_id,
                user_id,
                SUM(count) AS count
              FROM user_event_counts_by_day INNER JOIN profile_users USING (user_id)
              WHERE profile_id = #{profile_id} AND user_id NOT IN (SELECT user_id FROM user_blacklist)
              GROUP BY 1, 2
            ) event_counts
              LEFT JOIN ( SELECT users.id FROM users ) user_list ON user_list.id = user_id
              LEFT JOIN user_groups USING (user_id)
              LEFT JOIN group_trait_values USING (group_id)
              LEFT JOIN (SELECT id as traits_id, value group_name FROM trait_values) traits ON traits_id = group_trait_values.last_value_id
            WHERE (group_id IS NULL OR group_id NOT IN (SELECT group_id FROM group_blacklist))
              AND trait_id = (select id from group_traits WHERE name = '#{trait_name}')
          ) user_event_metrics_source
          GROUP BY 1, 2, 3
        ) user_event_metrics ON user_event_metrics.event_id = events.id
      )
      joins
    end

    def profile_id
      @options[:profile_id]
    end

    def trait_name
      @options[:trait_name] || 'account_name'
    end
  end
end
