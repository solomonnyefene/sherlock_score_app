module Query
  class EventsByGroup < ::Query::Query
    protected

      def check
        super
        raise "missing profile_id" unless profile_id
      end

      def select
        fields = [
          "#{scope}_name",
          "#{scope}_id",
          "events.name",
          "IFNULL(user_event_metrics.count, 0) count",
          "score",
        ]
        fields << "email" if user?
        if user?
          fields << 'CONCAT(
          IF(user_name = "", email, user_name), " (", IFNULL(user_group_name, "Unknown"), ")"
        ) AS display_name_with_group'
        end
        fields
      end

      def from
        "events"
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
            #{", email" if user?}
            #{", user_group_name" if user?}
          FROM (
            SELECT
              event_weights.*,
              event_id,
              count,
              user_groups.user_id,
              #{scope}_calculations.*
              #{", user_groups.group_id" if group?}
              #{", email.value AS email" if user?}
              , #{scope}_name.value AS #{scope}_name
              #{", user_group_name.value as user_group_name" if user?}
            FROM (
              SELECT event_id, user_id, SUM(count) AS count
              FROM user_event_counts_by_day INNER JOIN profile_users USING (user_id)
              WHERE
                profile_users.profile_id = #{profile_id}
                AND user_id NOT IN (SELECT user_id FROM user_blacklist)

                #{lookback_filter}
              GROUP BY event_id, user_id
            ) event_counts
              LEFT JOIN (SELECT users.id FROM users) user_list ON user_list.id = user_id
              LEFT JOIN user_groups USING (user_id)
              #{join_trait_name}
              #{join_weights}
              #{join_calculations}
            WHERE (
              user_groups.group_id IS NULL
              OR user_groups.group_id NOT IN (SELECT group_id FROM group_blacklist)
            )
          ) user_event_metrics_source
          GROUP BY
            #{scope}_id,
            #{scope}_name,
            event_id,
            last_seen,
            score,
            weight
            #{", email, user_group_name" if user?}
        ) user_event_metrics ON user_event_metrics.event_id = events.id
      )
        joins
      end

      def join_calculations
        scope_id = user? ? "user_groups.user_id" : "user_groups.#{scope}_id"
        "LEFT JOIN (
        SELECT
          score,
          last_seen,
          #{scope}_id AS calculations_#{scope}_id,
          profile_id AS calculations_profile_id
        FROM #{scope}_calculations
      ) #{scope}_calculations
        ON calculations_#{scope}_id = #{scope_id}
      AND calculations_profile_id = #{profile_id}"
      end

      def join_trait_name
        joins = []
        scope_id = user? ? "user_id" : "user_groups.#{scope}_id"
        joins << "LEFT JOIN `#{scope}s` ON #{scope}s.id = #{scope_id}"
        joins << "LEFT JOIN users ON users.id = user_id" if trait_scope_needs_users?
        joins << trait_join(trait_name_scope || scope, trait_name, as: "#{scope}_name")
        joins << trait_join(scope, :email, as: :email) if user?
        joins << "LEFT JOIN `groups` ON groups.id = group_id" if user?
        joins << trait_join(:group, @options[:name_trait], as: :user_group_name) if user?
        joins.join(" ")
      end

      def join_weights
        "LEFT JOIN (
        SELECT
          weight,
          event_id AS weight_event_id,
          profile_id AS weight_profile_id
        FROM event_weights
      ) event_weights
        ON weight_event_id = event_counts.event_id
        AND weight_profile_id = #{profile_id}
      "
      end

      def lookback
        @options[:lookback]&.to_i || 7
      end

      def all_time?
        lookback.negative?
      end

      def lookback_filter
        return if all_time?

        if lookback.zero?
          "AND days_since_epoch = #{today}"
        else
          "AND days_since_epoch >= #{today} - #{lookback}"
        end
      end

      def join_scoped_users
        if @options[:account_id].present?
        end
      end

      def order
        ["score DESC, name ASC"]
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
        @options[:trait_name] || "account_name"
      end

      def trait_name_scope
        @options[:trait_name_scope] || scope
      end

      def where
        clauses = ["weight IS NOT NULL"]
        clauses << "#{scope}_id IN (SELECT #{scope}_id FROM segment_current_#{scope}s WHERE segment_id = #{segment_id} AND profile_id = #{profile_id})" if segment_id&.positive?
        if @options[:account_id].present?
          clauses << "user_id in (select user_id from user_groups where user_groups.group_id = #{@options[:account_id]})"
          # clauses << "user_id in (SELECT users.id FROM users INNER JOIN profile_users ON profile_users.user_id = users.id AND profile_users.profile_id = #{profile_id} LEFT JOIN (SELECT user_id FROM user_blacklist) blacklisted_users ON blacklisted_users.user_id = users.id LEFT JOIN user_groups ON user_groups.user_id = users.id WHERE user_groups.group_id = #{@options[:account_id]} AND NOT IFNULL(blacklisted_users.user_id, FALSE) AND (user_groups.group_id IS NULL OR user_groups.group_id NOT IN (SELECT group_id FROM group_blacklist)) )"
        else
          clauses << "(IFNULL(score > 0, FALSE) || last_seen = #{today})" if segment_id&.negative?
        end
        clauses
      end

      def group?
        scope.to_sym == :group
      end

      def user?
        scope.to_sym == :user
      end

      def trait_scope_needs_users?
        scope != trait_name_scope && trait_name_scope.to_sym == :user
      end
  end
end
