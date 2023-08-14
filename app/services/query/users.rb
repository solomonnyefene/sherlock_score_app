module Query
  class Users < ::Query::Query
    FIELDS_THAT_NEED_PROFILE = %i[
      activation_rate
      activation_steps
      active
      adoption_rate_overall
      adoption_rate_recent
      email_insights,
      frequency
      group_url
      last_seen
      last_seen_days_ago
      overall_scored_event_ids
      overall_scored_events
      recently_scored_event_ids
      recently_scored_events
      score
      score_change
      raw_score_change_1d
      score_change_1d
      score_change_30d
      score_change_7d
      score_last_period
      score_trend_intercept_30d
      score_trend_intercept_7d
      score_trend_slope_30d
      score_trend_slope_7d
      score_yesterday
      scoring_profile_events
      segment_id
      segments
      url
    ].freeze

    FIELDS_THAT_NEED_CALCULATIONS = %i[
      active
      last_seen
      last_seen_days_ago
      score
      score_change
      raw_score_change_1d
      score_change_1d
      score_change_30d
      score_change_7d
      score_last_period
      score_trend_intercept_30d
      score_trend_intercept_7d
      score_trend_slope_30d
      score_trend_slope_7d
      score_yesterday
    ].freeze

    protected

      def defaults
        {
          # Whether to filter out users that aren't part of the profile. If this is false,
          # users outside the profile are included but have NULL scores
          profile_only: false,

          # Only include active users (with current score > 0 and/or did scored events today)
          active: false,

          # Only include new users (that first did events today)
          new: false,

          # Profile ID to use when fetching scores and other profile-scoped calculations (e.g. last_seen)
          profile_id: nil,

          # Only include users that are part of this segment
          segment_id: nil,

          # Whether to omit blacklisted users/groups
          respect_blacklist: true, # takes precedence over the following two flags
          respect_user_blacklist: true,
          respect_group_blacklist: true,
          no_profiling: false,
          # Only include the following user(s). The value can be a single user ID or array of user IDs
          user_id: nil,

          # Only include users that are part of the following group(s). The value can be a single group ID or array of group IDs
          group_id: nil,

          # Only include users that are present in the specified semijoin query
          # FIXME: accept a filter instance, rather than raw subquery
          semijoin: nil,
          semijoin_args: nil,

          # Only include users that did the specified event, over the specified lookback.
          # Event occurrences from today are excluded if lookback > 0. If lookback is nil, all
          # event occurrences are considered
          event_id: nil,
          event_lookback: nil,
          data_types: [],

          # Lookback to use when calculating adoption rate
          adoption_lookback: nil,

          # Lookback used to calculate the frequency. Should be the score lookback.
          lookback: nil,

          # Optional field to order by
          order_by: nil,
          desc: true,

          # Whether to secondary sort by user ID
          implicit_sort: true,

          # Optional pagination options
          limit: nil,
          offset: nil,

          # The trait to use when determining the user's name
          user_name_trait: "name",

          # The trait to use when determining the group's name
          name_trait: nil,
          name_trait_scope: nil, # user/group

          # Match users with a tracking ID, name or email that matches this search term
          matches: nil,

          owner_email_trait: "owner_email",
          owner_name_trait: "owner_name",

          # Factory for activations
          activation_factory: nil,

          # Array of valid completed activation steps to filter users [0, 1, 2...]
          activation_filter: nil,

          score_changed: false,
          raw_score_changed: false,

          # Segmentation breakdown
          segmentation_trait_id: nil,
          segmentation_trait_value_id: nil,
          segmentation_limit: 9,
          custom_filter: nil,

          # Outreach insights
          email_id: nil,
          # Trait IDs of traits to return for each user.
          # These trait values are returned with columns names formatted
          # as 'user_trait_{id}'.
          trait_ids: nil,

          # Trait names of traits to return for each user.
          # These trait values are returned with columns names formatted
          # as 'user_trait_{trait_name}'.
          trait_names: nil,
          set_owner_manually: false,
          apply_account_owner: false,
          score_has_changed: false,
          # Fields to include in the output
          include: {
            # A boolean column for each activation step
            # (e.g. activation_step_0, activation_step_1, ..., activation_step_N)
            # indicating whether the user has completed the step
            activation_steps: false,

            # A ratio indicating how many activation steps the user has completed [0.0, 1.0]
            activation_rate: false,

            # The amount of activation steps the user has completed
            activation_total: false,

            active: false,
            adoption_rate_overall: false,
            adoption_rate_recent: false,

            # This field indicates whether the user is blacklisted. The user might be part of a blacklisted
            # group, however that isn't checked here
            blacklisted: false,
            display_name: false,
            display_name_with_group: false,
            email: false,
            event_count: false,
            first_seen: false,
            group_id: false,
            group_name: false,
            id: true,
            last_seen: false,
            last_seen_days_ago: false,
            name: false,
            new: false,
            overall_scored_event_ids: false,
            overall_scored_events: false,
            profile_id: false,
            recently_scored_event_ids: false,
            recently_scored_events: false,
            score: false,
            score_change: false,

            # This field indicates whether the user has a row in the user_deletions table.
            # It is the created_at timestamp of the user_deletions row.
            deleted_at: false,

            # Score change when compared to the score at certain points in time (1. 7 or 30 days ago)
            raw_score_change_1d: false,
            score_change_1d: false,
            score_change_7d: false,
            score_change_30d: false,
            score_last_period: false,
            score_trend_intercept_30d: false,
            score_trend_intercept_7d: false,
            score_trend_slope_30d: false,
            score_trend_slope_7d: false,
            score_yesterday: false,
            scoring_profile_events: false,
            segments: false,
            tracking_id: false,

            # Fields related to Outreach insights
            email_insights: false,
            raw_score: false
          }
        }.symbolize_keys
      end

      def check
        super

        if requires_profile_id?
          raise "a profile ID is required" unless @options[:profile_id]
        end

        if include?(:recently_scored_events, :recently_scored_event_ids, :adoption_rate_recent)
          raise "an adoption rate lookback is required" unless @options[:adoption_lookback]
        end

        if requires_activation
          raise "an activation factory is required" unless @options[:activation_factory]
        end

        if include?(:group_name, :display_name_with_group)
          raise "missing name trait" unless @options[:name_trait]
          raise "missing name trait scope" unless @options[:name_trait_scope]
          scope = @options[:name_trait_scope] = @options[:name_trait_scope].to_sym
          raise "invalid name trait scope" unless %i[user group].include?(scope)
        end

        if include?(:owner_email)
          raise "missing user owner email trait" unless owner_email_trait_value
        end

        if include?(:owner_name, :owner_name_trait)
          raise "missing user owner name trait" unless owner_name_trait_value
        end

        if @options[:trait_ids]
          raise "invalid trait IDs" unless @options[:trait_ids].all? do |t|
                                             t.to_i.positive?
                                           rescue StandardError
                                             false
                                           end
        end

        if @options[:trait_names]
          raise "invalid trait names" unless @options[:trait_names].all? do |t|
                                             t.present?
                                           rescue StandardError
                                             false
                                           end
        end

        order_by = @options[:order_by]
        # raise 'invalid order by field' if order_by && order_by.to_s !~ /^[a-z0-9_]+$/

        if include?(:frequency, :frequency_raw)
          raise "a lookback is required" unless @options[:lookback]
        end

        if options?(:active) && options?(:newly_active, :newly_inactive)
          raise "can only use one of: active, newly_active, newly_inactive"
        end

        if filter_by_segmentation?
          raise "trait and trait value ids required" unless @options[:segmentation_trait_id] && @options[:segmentation_trait_value_id]
        end

        raise "event ID is required" if include?(:event_count) && !@options[:event_id]

        raise "email ID is required" if include?(:email_insights) && !@options[:email_id]
      end

      def select
        select = includes.keys.flat_map { |field| send(field) }

        @options[:trait_ids]&.each do |trait|
          select << "user_trait_#{trait}.value AS user_trait_#{trait}"
        end

        @options[:trait_names]&.each do |trait|
          select << "user_trait_#{trait}.value AS user_trait_#{trait}"
        end

        select
      end

      def from
        "users"
      end

      def joins
        joins = []

        if @options[:profile_only] || include?(:profile_id)
          @args << @options[:profile_id]
          joins << %(
          #{@options[:profile_only] ? 'INNER' : 'LEFT'} JOIN profile_users
             ON profile_users.user_id = users.id
            AND profile_users.profile_id = ?
        )
        end

        if !requires_user_calculations? && (options?(:active) || include?(*FIELDS_THAT_NEED_CALCULATIONS))
          @args << @options[:profile_id]
          joins << %(
          LEFT JOIN user_calculations
            ON user_calculations.user_id = users.id
           AND user_calculations.profile_id = ?
        )
        end

        joins << user_calculations_join if requires_user_calculations?

        if (@options[:respect_blacklist] && @options[:respect_user_blacklist]) || include?(:blacklisted)
          joins << "LEFT JOIN (#{blacklisted_users}) blacklisted_users ON blacklisted_users.user_id = users.id"
        end
        if include?(:raw_score_change_1d)
          joins << calculations_over_time_join(:user, 1, as: :calculations_1d_ago)
        end
        if include?(:score_change_1d)
          joins << calculations_over_time_join(:user, 1, as: :calculations_1d_ago)
        end
        if include?(:score_change_7d)
          joins << calculations_over_time_join(:user, 7, as: :calculations_7d_ago)
        end
        if include?(:score_change_30d)
          joins << calculations_over_time_join(:user, 30, as: :calculations_30d_ago)
        end

        if include?(:name, :display_name, :display_name_with_group) || @options[:matches]
          joins << trait_join(:user, @options[:user_name_trait], as: :name_trait)
        end
        if include?(:email, :display_name, :display_name_with_group) || @options[:matches]
          joins << trait_join(:user, "email", as: :email_trait)
        end

        if include?(:first_seen)
          joins << trait_join(:user, "created_at", as: :created_at_trait)
        end

        if @options[:group_id] ||
            include?(:group_id, :group_tracking_id, :group_owner_id, :group_url, :owner_email, :owner_name) ||
            (include?(:group_name, :display_name_with_group) && @options[:name_trait_scope] == :group)
          joins << "LEFT JOIN user_groups ON user_groups.user_id = users.id"
        end

        group_url if include?(:group_url)

        if include?(:group_name, :display_name_with_group)
          if @options[:name_trait_scope] == :user
            joins << trait_join(:user, @options[:name_trait], as: :group_name)
          else
            @args << @options[:name_trait]
            joins << %(
            LEFT JOIN group_trait_values group_name_values
              ON group_name_values.trait_id = (SELECT id FROM group_traits WHERE name = ?)
              AND group_name_values.group_id = user_groups.group_id
            LEFT JOIN trait_values group_name ON group_name.id = group_name_values.last_value_id
          )
          end
        end

        if include?(:group_tracking_id) || include?(:group_owner_id) || include?(:owner_id) || @options[:set_owner_manually]
          joins << "LEFT JOIN `groups` ON user_groups.group_id = `groups`.id"
        end

        if include?(:segments)
          @args << @options[:profile_id]
          joins << %(
          LEFT JOIN (
            SELECT user_id, GROUP_CONCAT(segment_id) AS segments
            FROM segment_current_users
            WHERE profile_id = ?
              #{inline_user_filter}
            GROUP BY 1
          ) user_segments ON user_segments.user_id = users.id
        )
        end

        if @options[:event_id]
          @args << @options[:event_id]
          event_lookback = @options[:event_lookback].to_i
          if event_lookback
            @args << event_lookback
            joins << %(
            LEFT JOIN (
              SELECT user_id, SUM(count) AS count
              FROM user_event_counts_by_day
              WHERE event_id = ?
                AND days_since_epoch >= #{today} - ?
                #{event_lookback.positive? ? "AND days_since_epoch < #{today}" : ''}
                #{inline_user_filter}
              GROUP BY 1
            ) event_count ON event_count.user_id = users.id
          )
          else
            joins << %(
            LEFT JOIN (
              SELECT user_id, SUM(count) AS count
              FROM user_event_counts_all_time
              WHERE event_id = ?
                #{inline_user_filter}
              GROUP BY 1
            ) event_count ON event_count.user_id = users.id
          )
          end
        end

        if include?(:overall_scored_events, :overall_scored_event_ids, :adoption_rate_overall)
          @args << @options[:profile_id]
          joins << %(
          LEFT JOIN (
            SELECT
              user_id,
              #{include?(:overall_scored_event_ids) ? 'GROUP_CONCAT(event_id) AS event_ids,' : ''}
              COUNT(*) AS count
            FROM user_event_counts_all_time
            INNER JOIN event_weights USING (event_id)
            WHERE profile_id = ?
              #{inline_user_filter}
            GROUP BY 1
          ) overall_scored_events ON overall_scored_events.user_id = users.id
        )
        end

        if include?(:recently_scored_events, :recently_scored_event_ids, :adoption_rate_recent)
          @args << @options[:profile_id]
          @args << @options[:adoption_lookback]
          joins << %(
          LEFT JOIN (
            SELECT
              user_id,
              #{include?(:recently_scored_event_ids) ? 'GROUP_CONCAT(DISTINCT event_id) AS event_ids,' : ''}
              COUNT(DISTINCT event_id) AS count
            FROM user_event_counts_by_day
            INNER JOIN event_weights USING (event_id)
            WHERE profile_id = ?
              AND days_since_epoch >= #{today} - ?
              #{inline_user_filter}
            GROUP BY 1
          ) recently_scored_events ON recently_scored_events.user_id = users.id
        )
        end

        if include?(:new) || @options[:new]
          joins << %(
          LEFT JOIN (
            SELECT user_id, SUM(count) AS count
            FROM user_event_counts_by_day
            WHERE days_since_epoch = #{today}
              #{inline_user_filter}
            GROUP BY 1
          ) total_events_today ON total_events_today.user_id = users.id
        )
          joins << %(
          LEFT JOIN (
            SELECT user_id, SUM(count) AS count
            FROM user_event_counts_all_time
            WHERE 1=1 #{inline_user_filter}
            GROUP BY 1
          ) total_events_ever ON total_events_ever.user_id = users.id
        )
        end

        if requires_activation && activation
          activation.step_filters.each_with_index do |filter_tree, i|
            @args.concat(filter_tree.args)
            joins << %(
            LEFT JOIN (
              #{filter_tree.sql}
            ) activation_step_#{i} ON activation_step_#{i}.user_id = users.id
          )
          end
        end

        @options[:trait_ids]&.each do |trait|
          joins << trait_join_by_id(:user, trait, as: "user_trait_#{trait}")
        end

        @options[:trait_names]&.each do |trait|
          joins << trait_join(:user, trait, as: "user_trait_#{trait}")
        end

        if include?(:frequency, :frequency_raw)
          included = @options[:no_profiling] ?  frequency_join_without_profile : frequency_join
          joins << included
        end

        joins << profile_list_join if include?(:profile_list)
        joins << owner_name_trait_join if include?(:owner_name, :owner_name_trait)
        if include?(:owner_email)
          joins << owner_email_trait_join
          joins << account_owner_email_trait_join
        end
        joins << account_owner_name_trait_join if include?(:owner_name)
        joins << email_insights_join if @options[:email_id]
        joins << user_deletion_join if include?(:deleted_at)

        joins
      end

      def where
        where = []

        if @options[:segment_id]
          @args << @options[:segment_id]
          @args << @options[:profile_id]
          where << "users.id IN (SELECT user_id FROM segment_current_users WHERE segment_id = ? AND profile_id = ?)"
        end

        if @options[:semijoin]
          @args.concat(@options[:semijoin_args] || [])
          where << "users.id IN (#{@options[:semijoin]})"
        end

        where << "(#{active?})" if @options[:active]
        where << "(#{new?})" if @options[:new]

        where << "event_count.count > 0" if @options[:event_id]
        where << "(#{score_has_changed?})" if @options[:score_has_changed]
        where << "users.id #{is_in(@options[:user_id])}" if @options[:user_id]
        where << "user_groups.group_id #{is_in(@options[:group_id])}" if @options[:group_id]

        if @options[:respect_blacklist]
          where << "NOT IFNULL(blacklisted_users.user_id, FALSE)"

          if @options[:respect_group_blacklist]
            where << if @options[:group_id] || include?(:group_id)
              "(user_groups.group_id IS NULL OR user_groups.group_id NOT IN (#{blacklisted_groups}))"
                     else
                       "users.id NOT IN (#{blacklisted_group_users})"
            end
          end
        end

        if @options[:matches]
          clauses = %w[
            name_trait.value
            email_trait.value
            users.tracking_id
          ].map do |field|
            @args << @options[:matches]
            "LOWER(#{field}) LIKE LOWER(CONCAT('%', ?, '%'))"
          end

          where << "(#{clauses.join(' OR ')})"
        end

        if @options[:custom_filter]
          filter_tree = custom_filter

          @args.concat(filter_tree.args)

          # Simplest way to get the custom filter to work
          # most likely not the most effecient...
          # might be better to add this as a join
          # or possibly use the filter tree only
          where << "users.id IN (#{filter_tree.sql})"
        end

        where << "score_change != 0 or score_change is not null " if @options[:score_changed]
        where << where_steps_include if @options[:steps_include]&.any?
        where << where_steps_exclude if @options[:steps_exclude]&.any?
        where << activation_filter if @options[:activation_filter]
        where << newly_active if options?(:newly_active)
        where << newly_inactive if options?(:newly_inactive)
        where << recently_engaged if options?(:recently_engaged)
        where << recently_disengaged if options?(:recently_disengaged)

        if filter_by_segmentation?
          if @options[:segmentation_trait_value_id] == "0"
            @args << @options[:segmentation_trait_id]
            @args << @options[:segmentation_trait_id]
            @args << @options[:segmentation_limit]

            where << %[
            users.id IN (
              SELECT user_id
              FROM user_trait_values
              WHERE trait_id = ? AND last_value_id NOT IN (
                SELECT top_users.trait_value_id
                FROM (
                  SELECT
                    CAST(IFNULL(count(trait_values.value), 0) AS UNSIGNED) AS occurrence,
                    trait_values.id AS trait_value_id
                  FROM user_traits
                  INNER JOIN user_trait_values ON user_trait_values.trait_id = user_traits.id AND user_trait_values.trait_id = ?
                  INNER JOIN trait_values ON trait_values.id = last_value_id
                  WHERE value IS NOT NULL AND value != ""
                  GROUP BY trait_values.id, trait_values.value
                  ORDER BY occurrence DESC LIMIT ?
                ) AS top_users
              )
            )
          ]
          else
            @args << @options[:segmentation_trait_value_id]
            @args << @options[:segmentation_trait_id]
            where << %[
            users.id IN (
              SELECT user_trait_values.user_id
              FROM user_traits
              INNER JOIN user_trait_values ON user_trait_values.last_value_id = ? AND user_trait_values.trait_id = ?
            )
          ]
          end
        end

        where << email_insights_where if options?(:email_id)

        where
      end

      def order
        order = []

        field = @options[:order_by]
        if field
          field = "LOWER(#{field})" if field == "display_name" || field == "display_name_with_group"
          order << "#{converted_field(field)} #{@options[:desc] ? 'DESC' : ''}"
        end

        order << ["users.id"] if @options[:implicit_sort] && !single_user?
        order
      end
    private

      def  data_mapping
        return  { "float": "DECIMAL(16,3)", "integer": "SIGNED", "datetime": "DATETIME", "percentage": "DECIMAL(16,6)" }
      end

      def converted_field(field)
        data_type = data_type(field)
        if data_type.present? && data_type != "string" && data_mapping[data_type.to_sym].present?
          return "CAST(#{field} AS #{data_mapping[data_type.to_sym]} )"
        else
          return field
        end
      end

      def data_type(field)
        if @options[:data_types].present?
          field_id = field.to_s.split("_")&.last
          row = @options[:data_types].find { |data| data["id"] == field_id.to_i && data["scope"] == "user" }
          curr_type = row["data_type"] if row.present?
          return curr_type
        else
        end
      end

      def account_owner_email_trait_join
        @args << @options[:owner_email_trait]
        %(
        LEFT JOIN group_trait_values account_owner_email_values
          ON account_owner_email_values.trait_id = (SELECT id FROM group_traits WHERE name = ? LIMIT 1)
          AND account_owner_email_values.group_id = user_groups.group_id
        LEFT JOIN trait_values account_owner_email ON account_owner_email.id = account_owner_email_values.last_value_id
      )
      end

      def account_owner_name_trait_join
        @args << @options[:owner_name_trait]
        if @options[:set_owner_manually]
          %(
          LEFT JOIN user_trait_values account_owner_name_values
            ON account_owner_name_values.trait_id = (SELECT id FROM user_traits WHERE name = ? LIMIT 1)
            AND account_owner_name_values.user_id = user_groups.user_id
          LEFT JOIN trait_values account_owner_name ON account_owner_name.id = account_owner_name_values.last_value_id
        )
        else

          %(
        LEFT JOIN group_trait_values account_owner_name_values
          ON account_owner_name_values.trait_id = (SELECT id FROM group_traits WHERE name = ? LIMIT 1)
          AND account_owner_name_values.group_id = user_groups.group_id
        LEFT JOIN trait_values account_owner_name ON account_owner_name.id = account_owner_name_values.last_value_id
      )
        end
      end

      # Field definitions for :include

      def activation_rate
        if activation
          "ROUND((#{completed_steps}) / #{activation_steps_sql.length}, 2) AS activation_rate"
        else
          "0.0 AS activation_rate"
        end
      end

      def activation_steps
        activation_steps_sql.each_with_index.map { |step, i| "(#{step}) AS activation_step_#{i}" }
      end

      def activation_total
        "#{completed_steps} AS activation_total"
      end

      def active
        "(#{active?}) AS active"
      end

      def adoption_rate_overall
        @args << @options[:profile_id]
        %[IFNULL(
          overall_scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?),
          0.0
        ) AS adoption_rate_overall]
      end

      def adoption_rate_recent
        @args << @options[:profile_id]
        %[IFNULL(
          recently_scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?),
          0.0
        ) AS adoption_rate_recent]
      end

      def blacklisted
        "(blacklisted_users.user_id IS NOT NULL) AS blacklisted"
      end

      def display_name
        "#{display_name_sql} AS display_name"
      end

      def display_name_with_group
        %[IF(group_name.value IS NULL OR group_name.value = "",
          #{display_name_sql},
          CONCAT(#{display_name_sql}, " (", group_name.value, ")")
        ) AS display_name_with_group]
      end

      def email
        "email_trait.value AS email"
      end

      def email_insights
        [
          "email_insights.status AS status",
          "email_insights.sender AS sender",
          "email_insights.updated_at AS updated_at",
        ]
      end

      def email_insights_join
        @args << @options[:email_id]
        %[LEFT JOIN (
          SELECT
            subject_id AS user_id,
            detail->>'$.message.from' AS sender,
            status,
            updated_at
          FROM target_executions
          WHERE alert_id = ?
       ) AS email_insights ON email_insights.user_id = users.id]
      end

      def email_insights_where
        %[email_insights.status IS NOT NULL]
      end

      def event_count
        "CAST(IFNULL(event_count.count, 0) AS UNSIGNED) AS event_count"
      end

      def first_seen
        "#{tenure('created_at_trait.value')} AS first_seen"
      end

      def custom_filter
        ::FilterTree::Filter.from_type(
          scope: "user",
          timezone: @timezone,
          profile_id: @options[:profile_id],
          **@options[:custom_filter].deep_symbolize_keys,
        )
      end

      def frequency
        "CONCAT(IFNULL(days_active, 0), '/#{@options[:lookback]}') AS frequency"
      end

      def frequency_raw
        "IFNULL(days_active, 0) AS frequency_raw"
      end

      def group_id
        "user_groups.group_id"
      end

      def group_name
        "group_name.value AS group_name"
      end

      def group_tracking_id
        "groups.tracking_id group_tracking_id"
      end
      def owner_id
        "groups.id group_owner_id"
      end

      def id
        "users.id"
      end

      def last_seen
        %(
        DATE(
          CONVERT_TZ(
            FROM_UNIXTIME(user_calculations.last_seen * 86400),
            @@global.time_zone,
            '+00:00'
          )
        ) AS last_seen
      )
      end

      def deleted_at
        "user_deletions.created_at AS deleted_at"
      end

      def last_seen_days_ago
        "(#{today} - user_calculations.last_seen) AS last_seen_days_ago"
      end

      def name
        "name_trait.value AS name"
      end

      def new
        "(#{new?}) AS new"
      end

      def overall_scored_events
        "CAST(IFNULL(overall_scored_events.count, 0) AS UNSIGNED) AS overall_scored_events"
      end

      def overall_scored_event_ids
        "overall_scored_events.event_ids AS overall_scored_event_ids"
      end

      def owner_email
        "COALESCE(owner_email_trait.value, account_owner_email.value) AS owner_email"
      end

      def owner_email_trait
        %[IF(owner_email_trait.value IS NULL,
        '#{@options[:owner_email_trait]}',
        '#{owner_email_trait_value}'
      ) AS owner_email_trait]
      end

      def owner_email_trait_value
        @options[:owner_email_trait].to_sym
      end

      def owner_email_trait_join
        trait_join(:user, owner_email_trait_value, as: :owner_email_trait)
      end

      def owner_name
        # @options[:set_owner_manually] ? "COALESCE(groups.owner_id, 'Manual Owner') AS owner_id" :  "COALESCE(owner_name_trait.value, 'No Owner') AS owner_name"
        # @options[:set_owner_manually] ?  "COALESCE(#{@options[:apply_account_owner] ? "groups" : "users"}.owner_id, 'Manual Owner') AS owner_id" : "COALESCE(owner_name_trait.value, account_owner_name.value, 'No Owner') AS owner_name"
        "COALESCE(#{@options[:apply_account_owner] == true ? 'owner_name_trait.value' : 'account_owner_name.value'}, 'No Owner') AS owner_name"
      end

      def owner_name_trait
        %[IF(owner_name_trait.value IS NULL,
        '#{@options[:owner_name_trait]}',
        '#{owner_name_trait_value}'
      ) AS owner_name_trait]
      end

      def owner_name_trait_value
        @options[:owner_name_trait].to_sym
      end

      def owner_name_trait_join
        trait_join(:user, owner_name_trait_value, as: :owner_name_trait)
      end

      def profile_id
        "profile_users.profile_id"
      end

      def profile_list
        "profile_ids"
      end

      def recently_scored_events
        "CAST(IFNULL(recently_scored_events.count, 0) AS UNSIGNED) AS recently_scored_events"
      end

      def recently_scored_event_ids
        "recently_scored_events.event_ids AS recently_scored_event_ids"
      end

      def score
        "user_calculations.score"
      end

      def raw_score
        "user_calculations.raw_score"
      end

      def score_yesterday
        "user_calculations.score_yesterday"
      end

      def score_last_period
        "user_calculations.score_last_period"
      end

      def score_change
        "user_calculations.score_change"
      end

      def score_change_1d
        "IFNULL(user_calculations.score, 0.0) - IFNULL(calculations_1d_ago.score, 0.0) AS score_change_1d"
      end

      def raw_score_change_1d
        "IFNULL(user_calculations.raw_score, 0.0) - IFNULL(calculations_1d_ago.raw_score, 0.0) AS raw_score_change_1d"
      end

      def score_change_7d
        "IFNULL(user_calculations.score, 0.0) - IFNULL(calculations_7d_ago.score, 0.0) AS score_change_7d"
      end

      def score_change_30d
        "IFNULL(user_calculations.score, 0.0) - IFNULL(calculations_30d_ago.score, 0.0) AS score_change_30d"
      end

      def score_trend_slope_7d
        "user_calculations.score_trend_slope_7d"
      end

      def score_trend_slope_30d
        "user_calculations.score_trend_slope_30d" if include?(:score_trend_slope_30d)
      end

      def score_trend_intercept_7d
        "user_calculations.score_trend_intercept_7d"
      end

      def score_trend_intercept_30d
        "user_calculations.score_trend_intercept_30d"
      end

      def scoring_profile_events
        @args << @options[:profile_id]
        "(SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) AS scoring_profile_events"
      end

      def segments
        "user_segments.segments"
      end

      def tracking_id
        "users.tracking_id"
      end

      # End of the field definitions

      def single_user?
        @options[:user_id] && !@options[:user_id].is_a?(Array)
      end

      def inline_user_filter
        # this is a performance optimization for nested subqueries
        # if we're only after rows for a selection of users, we can manually push down the user ID filter
        return unless @options[:user_id]

        "AND user_id #{is_in(@options[:user_id])}"
      end

      def new?
        %(
        IFNULL(
          total_events_today.count > 0 AND
          total_events_today.count = total_events_ever.count
        , FALSE)
      )
      end

      def active?
        # a user is considered active if:
        # - they have a non-zero score (i.e. did a scored event within the lookback period), OR
        # - they've done a scored event today
        "IFNULL(user_calculations.score > 0, FALSE) || user_calculations.last_seen = #{today}"
      end

      def score_has_changed?
        # - Checking for only users with changes in their raw_scores.
        %[
        (
          user_calculations.raw_score IS NOT NULL
          AND
          IFNULL(user_calculations.raw_score, 0.0) - IFNULL(calculations_1d_ago.raw_score, 0.0) >= 0.1
        )
      ]
      end
      # Private: Define a filter for a user who was active during the current
      #          scoring period and was inactive during the previous one.
      #
      # Returns String of SQL
      def newly_active
        %[(IF(user_calculations.score IS NULL, FALSE, user_calculations.score > 0)
          && IF(user_calculations.score_last_period IS NULL, TRUE, user_calculations.score_last_period = 0)
        )]
      end

      def requires_user_calculations?
        options?(:newly_active,
                 :newly_inactive,
                 :recently_disengaged,
                 :recently_engaged)
      end

      def user_calculations_join
        @args << @options[:profile_id]
        %(
        INNER JOIN user_calculations
          ON user_calculations.user_id = users.id
         AND user_calculations.profile_id = ?
      )
      end

      # Private: Define a filter for a user who was active during the current
      #          scoring period and was inactive during the previous one.
      #
      # Returns String of SQL
      def newly_inactive
        %[(IF(user_calculations.score IS NULL, TRUE, user_calculations.score = 0)
          && IF(user_calculations.score_last_period IS NULL, FALSE, user_calculations.score_last_period > 0)
        )]
      end

      # Private: Define a filter for recently engaged users.
      #
      #          A user is recently engaged if their score has changed
      #          positively over 0.1.
      #
      # Returns String
      def recently_engaged
        %[(IF(
        user_calculations.score_change IS NULL,
        FALSE,
        user_calculations.score_change >= 0.1))]
      end

      # Private: Define a filter for recently disengaged users.
      #
      #          A user is recently disengaged if their score has changed
      #          negatively 0.1 or less.
      #
      # Returns String
      def recently_disengaged
        %[(IF(
        user_calculations.score_change IS NULL,
        FALSE,
        user_calculations.score_change <= -0.1))]
      end

      def display_name_sql
        %[IF(
          name_trait.value IS NOT NULL AND name_trait.value != "",
          name_trait.value,
          IF(
            email_trait.value IS NOT NULL AND email_trait.value != "",
            email_trait.value,
            users.tracking_id))]
      end

      def activation
        @activation ||= @options[:activation_factory].user_activation(@options[:profile_id])
      end

      def activation_steps_sql
        return [] unless activation
        Array.new(activation.steps.length) { |i| "activation_step_#{i}.user_id IS NOT NULL" }
      end

      def frequency_join
        @args << @options[:profile_id]
        @args << today - lookback
        @args << today
        @args << user_id if user_id?
        %[LEFT JOIN (
        SELECT
          COUNT(DISTINCT #{today} - days_since_epoch) AS days_active,
          user_id
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND days_since_epoch BETWEEN ? AND ?
          #{'AND user_id = ?' if user_id?}
        GROUP BY user_id
      ) user_frequency ON user_frequency.user_id = users.id]
      end

      def frequency_join_without_profile
        @args << today - lookback
        @args << today
        @args << user_id if user_id?
        %[LEFT JOIN (
        SELECT
          COUNT(DISTINCT #{today} - days_since_epoch) AS days_active,
          user_id
        FROM user_event_counts_by_day
        WHERE days_since_epoch BETWEEN ? AND ?
          #{'AND user_id = ?' if user_id?}
        GROUP BY user_id
      ) user_frequency ON user_frequency.user_id = users.id]
      end

      def user_deletion_join
        %[LEFT JOIN user_deletions
        ON user_deletions.user_id = users.id]
      end

      def lookback
        @options[:lookback] - 1
      end

      def user_id
        @options[:user_id]
      end

      def user_id?
        @options[:user_id].present?
      end

      def profile_list_join
        %[LEFT JOIN (
        SELECT GROUP_CONCAT(DISTINCT profile_id) profile_ids, user_id
        FROM profile_users
        GROUP BY user_id
      ) profiles ON users.id = profiles.user_id]
      end

      def where_steps_include
        @options[:steps_include].map do |step_index|
          "activation_step_#{step_index}.user_id IS NOT NULL"
        end
      end

      def where_steps_exclude
        @options[:steps_exclude].map do |step_index|
          "activation_step_#{step_index}.user_id IS NULL"
        end
      end

      def requires_activation
        include?(
          :activation_rate,
          :activation_steps,
          :activation_total,
          :steps_exclude,
          :steps_include
        ) || options?(:activation_filter)
      end

      def requires_profile_id?
        include?(*FIELDS_THAT_NEED_PROFILE) ||
          options?(:active,
                   :newly_active,
                   :newly_inactive,
                   :profile_only,
                   :recently_engaged,
                   :segment_id)
      end

      def completed_steps
        "(#{activation_steps_sql.map { |step| "CAST(#{step} AS UNSIGNED)" }.join(' + ')})"
      end

      def activation_filter
        "#{completed_steps} IN (#{@options[:activation_filter].join(',')})"
      end

      def filter_by_segmentation?
        @options[:segmentation_trait_id] || @options[:segmentation_trait_value_id]
      end

      def group_url
        "IF(user_groups.group_id IS NULL,
        NULL,
        CONCAT('https://app.sherlockscore.com/scores/#{@options[:profile_id]}/accounts/', user_groups.group_id)
      ) AS group_url"
      end

      def url
        "CONCAT('https://app.sherlockscore.com/scores/#{@options[:profile_id]}/users/', users.id) AS url"
      end
  end
end
