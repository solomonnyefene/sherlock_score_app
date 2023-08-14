module Query
  class SegmentationSherlock < ::Query::Query
    protected

      def defaults
        {
          # A required scope, either 'user' or 'group'
          scope: nil,

          # Score id
          profile_id: nil,

          # Only active users or accounts
          active: false,

          # Segmentation type
          type: nil,

          # Activation factory for steps count type
          activation_factory: nil,
        }
      end

      def check
        super

        raise "missing scope" unless scope
        raise "invalid scope: #{scope}" unless %i[user group].include?(scope)
        raise "missing profile ID" unless @options[:profile_id]
        raise "invalid type: #{type}" unless %i[score activation recent_adoption overall_adoption tenure].include?(type)
        raise "an activation factory is required" unless type != :activation || @options[:activation_factory]
      end

      def select
        select = []

        if type == :score
          select = [
            'SUM(IF(calculations.score = 0 OR calculations.score IS NULL, 1, 0)) AS "score_0"',
            'SUM(IF(calculations.score > 0 AND calculations.score <= 0.25, 1, 0)) AS "score_1_to_25"',
            'SUM(IF(calculations.score > 0.25 AND calculations.score <= 0.5, 1, 0)) AS "score_26_to_50"',
            'SUM(IF(calculations.score > 0.5 AND calculations.score <= 0.75, 1, 0)) AS "score_51_to_75"',
            'SUM(IF(calculations.score > 0.75, 1, 0)) AS "score_76_to_100"'
          ]
        end

        if type == :activation
          select << "SUM(IF(activation_total.total IS NULL, 1, 0)) AS activation_0"

          for index in 1..activation.steps.length do
            select << "SUM(IF(activation_total.total = #{index}, 1, 0)) AS activation_#{index}"
          end

          select << "#{activation.steps.length} AS activation_total"
        end

        if %i[recent_adoption overall_adoption].include?(type)
          for i in 1..7
            @args << @options[:profile_id]
          end

          select = [
            %[
            SUM(IF(
              scored_events.count = 0 OR scored_events.count IS NULL,
              1, 0
            )) AS "#{type}_0"
          ],
            %[
            SUM(IF(
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) > 0 AND
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) <= 0.25,
              1, 0
            )) AS "#{type}_1_to_25"
          ],
            %[
            SUM(IF(
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) > 0.25 AND
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) <= 0.5,
              1, 0
            )) AS "#{type}_26_to_50"
          ],
            %[
            SUM(IF(
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) > 0.5 AND
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) <= 0.75,
              1, 0
            )) AS "#{type}_51_to_75"
          ],
            %[
            SUM(IF(
              scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) > 0.75,
              1, 0
            )) AS "#{type}_76_to_100"
          ]
          ]
        end

        if type == :tenure
          select = [
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) < 30,
              1, 0
            )) AS "tenure_0_to_30"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 30 AND
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) <= 90,
              1, 0
            )) AS "tenure_30_to_90"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 90 AND
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) <= 365,
              1, 0
            )) AS "tenure_90_to_365"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 365 AND
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) <= 730,
              1, 0
            )) AS "tenure_365_to_730"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 730 AND
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) <= 1095,
              1, 0
            )) AS "tenure_730_to_1095"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 1095 AND
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) <= 1460,
              1, 0
            )) AS "tenure_1095_to_1460"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 1460 AND
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) <= 1825,
              1, 0
            )) AS "tenure_1460_to_1825"
          ],
            %[
            SUM(IF(
              DATEDIFF(CURDATE(), FROM_UNIXTIME(#{tenure('first_seen.value')} / 1000)) > 1825, 1, 0
            )) AS "tenure_over_1825"
          ]
          ]
        end

        select
      end

      def from
        "`#{scope}s`"
      end

      def joins
        joins = []

        if (@options[:active] || type == :score)
          @args << @options[:profile_id]
          joins << %(
          LEFT JOIN #{scope}_calculations calculations
            ON calculations.#{scope}_id = #{scope}s.id
            AND calculations.profile_id = ?
        )
        end

        if type == :activation
          activation_joins = activation.step_filters.map do |filter_tree|
            @args.concat(filter_tree.args)
            filter_tree.sql
          end

          joins << %(
          LEFT JOIN (
            SELECT
              steps.#{scope}_id,
              IFNULL(COUNT(steps.#{scope}_id), 0) AS total
            FROM (
              #{activation_joins.join(' UNION ALL ')}
            ) steps
            GROUP BY steps.#{scope}_id
          ) activation_total ON #{scope}s.id = activation_total.#{scope}_id
        )
        end

        if type == :overall_adoption
          @args << @options[:profile_id]
          joins << %[
          LEFT JOIN (
            SELECT
              #{scope}_id,
              COUNT(*) AS count
            FROM #{scope}_event_counts_all_time
            INNER JOIN event_weights USING (event_id)
            WHERE profile_id = ?
            GROUP BY 1
          ) scored_events ON scored_events.#{scope}_id = #{scope}s.id
        ]
        end

        if type == :recent_adoption
          @args << @options[:profile_id]
          joins << %[
          LEFT JOIN (
            SELECT
              #{scope}_id,
              COUNT(DISTINCT event_id) AS count
            FROM #{scope}_event_counts_by_day
            INNER JOIN event_weights USING (event_id)
            WHERE profile_id = ?
              AND days_since_epoch >= #{today} - 7
            GROUP BY 1
          ) scored_events ON scored_events.#{scope}_id = #{scope}s.id
        ]
        end

        if type == :tenure
          if scope == :user
            joins << %[
            LEFT JOIN #{scope}_trait_values first_seen_trait
              ON first_seen_trait.trait_id = (SELECT id FROM #{scope}_traits WHERE name = 'created_at' or name = 'createdAt')
              AND first_seen_trait.#{scope}_id = #{scope}s.id
            LEFT JOIN trait_values first_seen ON first_seen.id = first_seen_trait.last_value_id
          ]
          else
            joins << %[
            LEFT JOIN (
              SELECT
                user_groups.group_id AS group_id,
                min(first_seen.value) AS value
              FROM users
              LEFT JOIN user_groups ON user_groups.user_id = users.id
              LEFT JOIN user_trait_values first_seen_trait
                ON first_seen_trait.trait_id = (SELECT id FROM user_traits WHERE name = 'created_at' or name = 'createdAt')
                AND first_seen_trait.user_id = users.id
              LEFT JOIN trait_values first_seen ON first_seen.id = first_seen_trait.last_value_id
              WHERE users.id NOT IN (#{blacklisted_users})
              GROUP BY group_id
            ) first_seen ON groups.id = first_seen.group_id
          ]
          end
        end

        joins
      end

      def where
        where = []

        blacklist = scope == :user ? "#{blacklisted_users} UNION ALL #{blacklisted_group_users}" : blacklisted_groups

        profile_users = "SELECT user_id FROM profile_users WHERE profile_id = ?"
        profile_query_by_scope = {
          group: "SELECT group_id FROM user_groups WHERE user_id IN (#{profile_users})",
          user: profile_users
        }

        @args << @options[:profile_id]
        where << "#{scope}s.id NOT IN (#{blacklist})"
        where << "#{scope}s.id IN (#{profile_query_by_scope[scope]})"

        if @options[:segment_id]
          @args << @options[:segment_id]
          @args << @options[:profile_id]

          where << %[
          #{scope}s.id IN (
            SELECT #{scope}_id
            FROM segment_current_#{scope}s
            WHERE segment_id = ? AND profile_id = ?
          )
        ]
        end

        if @options[:active]
          where << "calculations.score > 0"
        end

        if type == :tenure
          where << "first_seen.value IS NOT NULL"
        end

        where
      end

      def limit
        nil
      end

    private

      def scope
        @scope ||= begin
          scope = @options[:scope] ? @options[:scope].to_sym : nil
          if scope == :account
            scope = :group
          end
          scope
        end
      end

      def type
        @type ||= @options[:type] ? @options[:type].to_sym : nil
      end

      def activation
        @activation ||= scope == :user ? @options[:activation_factory].user_activation(@options[:profile_id]) : @options[:activation_factory].group_activation(@options[:profile_id])
      end

      def activation_steps_sql
        return [] unless activation

        Array.new(activation.steps.length) { |i| "activation_step_#{i}.#{scope}_id IS NOT NULL" }
      end

      def completed_steps
        "(#{activation_steps_sql.map { |step| "CAST(#{step} AS UNSIGNED)" }})"
      end
  end
end
