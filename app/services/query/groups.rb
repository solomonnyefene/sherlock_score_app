module Query
  class Groups < ::Query::Query
    protected

      FIELDS_THAT_NEED_PROFILE = %i[
        activation_rate
        activation_steps
        active
        adoption_rate_overall
        adoption_rate_recent
        event_count
        event_usage_decreased
        event_usage_increased
        frequency
        frequency_raw
        last_seen
        last_seen_days_ago
        overall_scored_events
        recently_scored_events
        score
        score_change
        raw_score_change_1d
        score_change_1d
        score_change_30d
        score_change_7d
        score_change_percentage_7d
        score_change_percentage_30d
        score_last_period
        score_trend_intercept_30d
        score_trend_intercept_7d
        score_trend_slope_30d
        score_trend_slope_7d
        score_yesterday
        scoring_profile_events
        segments
        active_user_percentage
        url
      ].freeze

      FIELDS_THAT_NEED_USERS = %i[
        active_user_percentage
        active_user_percentage_last_period
        active_user_percentage_yesterday
        active_users
        active_users_last_period
        active_users_yesterday
        email_sent,
        first_seen
        new_users
        profile_users
        total_users
      ].freeze

      FIELDS_THAT_NEED_CALCULATIONS = %i[
        active
        event_usage_decreased
        event_usage_increased
        events_not_triggered
        last_seen
        last_seen_days_ago
        score
        score_change
        raw_score_change_1d
        score_change_1d
        score_change_30d
        score_change_7d
        score_change_percentage_7d
        score_change_percentage_30d
        score_last_period
        score_trend_intercept_30d
        score_trend_intercept_7d
        score_trend_slope_30d
        score_trend_slope_7d
        score_yesterday
        top_events_90_days
      ].freeze

      def defaults
        {
          # Factory for activations
          activation_factory: nil,
          # Array of valid completed activation steps to filter groups [0, 1, 2...]
          activation_filter: nil,
          # Only include active groups (with at least one active user)
          active: false,
          # Lookback to use when calculating adoption rate
          adoption_lookback: nil,
          # Only include groups that did the specified event, over the specified lookback.
          # Event occurrences from today are excluded if lookback > 0. If lookback is nil, all
          # event occurrences are considered
          event_id: nil,
          event_lookback: nil,
          # Only include the following group(s). The value can be a single group ID or array of group IDs
          group_id: nil,
          # Whether to secondary sort by group ID
          implicit_sort: true,
          # Optional pagination options
          limit: nil,
          offset: nil,
          # Lookback used to calculate the frequency. Should be the score lookback.
          lookback: nil,
          # Match groups with a tracking ID or name that matches this search term
          matches: nil,
          # The trait to use when determining the group's name
          name_trait: nil,
          name_trait_scope: nil,
          # user/group
          # Only include new groups (where all *profile* users are new)
          new: false,
          owner_email_trait: :owner_email,
          owner_name_trait: :owner_name,
          # Optional field to order by
          order_by: nil,
          desc: true,
          # Whether to filter out groups that aren't part of the profile. A group is part of the
          # profile if it has at least one non-blacklisted user that's part of the profile. If this
          # is false, groups outside the profile are included but have NULL scores
          profile_only: false,
          set_owner_manually: false,
          apply_account_owner: false,
          # Profile ID to use when fetching scores and other profile-scoped calculations (e.g. last_seen)
          profile_id: nil,
          # Whether to omit blacklisted users/groups
          respect_blacklist: true,
          # takes precedence over the following two flags
          respect_user_blacklist: true,
          respect_group_blacklist: true,
          no_profiling: true,
          score_changed: false,
          raw_score_changed: false,
          # Only include groups that are part of this segment
          segment_id: nil,
          # Only include groups that are present in the specified semijoin query
          # FIXME: accept a filter instance, rather than raw subquery
          semijoin: nil,
          semijoin_args: nil,
          # Segmentation breakdown
          segmentation_trait_id: nil,
          segmentation_trait_value_id: nil,
          segmentation_limit: 9,
          custom_filter: nil,

          # Trait IDs of traits to return for each user.
          # These trait values are returned with columns names formatted
          # as 'user_trait_{id}'.
          trait_ids: nil,
          data_types: [],

          # Trait names of traits to return for each user.
          # These trait values are returned with columns names formatted
          # as 'user_trait_{trait_name}'.
          trait_names: nil,
          score_has_changed: false,

          include: {
            # Fields to include in the output
            # A boolean column for each activation step (e.g.
            # activation_step_0, activation_step_1, ..., activation_step_N)
            # indicating whether the group has completed the step
            activation_steps: false,
            # The amount of activation steps the group has completed
            activation_total: false,
            # A ratio indicating how many activation steps the group has completed [0.0, 1.0]
            activation_rate: false,
            active: false,
            active_user_percentage: false,
            active_user_percentage_last_period: false,
            active_user_percentage_yesterday: false,
            active_users: false,
            active_users_last_period: false,
            active_users_yesterday: false,
            adoption_rate_overall: false,
            adoption_rate_recent: false,
            blacklisted: false,
            event_count: false,
            first_seen: false,
            id: true,
            last_seen: false,
            last_seen_days_ago: false,
            name: false,
            new_users: false,
            overall_scored_events: false,
            profile_users: false,
            recently_scored_events: false,
            raw_score: false,
            score: false,
            score_change: false,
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
            total_users: false,
            tracking_id: false
          }
        }
      end

      def check
        super

        if include?(*FIELDS_THAT_NEED_PROFILE) || options?(:segment_id)
          raise "a profile ID is required" unless @options[:profile_id]
        end

        if include?(:display_name, :name)
          raise "missing name trait" unless @options[:name_trait]
          raise "missing name trait scope" unless @options[:name_trait_scope]
          scope = @options[:name_trait_scope] = @options[:name_trait_scope].to_sym
          raise "invalid name trait scope" unless %i[user group].include?(scope)
        end

        if include?(:owner_email)
          raise "missing owner email trait" unless owner_email_trait
        end

        if include?(:owner_name)
          raise "missing owner name trait" unless owner_name_trait
        end

        if include?(:recently_scored_events, :adoption_rate_recent)
          unless @options[:adoption_lookback]
            raise "an adoption rate lookback is required"
          end
        end

        if requires_activation
          unless @options[:activation_factory]
            raise "an activation factory is required"
          end
        end

        if @options[:trait_ids]
          unless @options[:trait_ids].all? do |t|
                   t.to_i.positive?
                 rescue StandardError
                   false
                 end
            raise "invalid trait IDs"
          end
        end

        if @options[:trait_names]
          unless @options[:trait_names].all? do |t|
                   t.present?
                 rescue StandardError
                   false
                 end
            raise "invalid trait names"
          end
        end

        order_by = @options[:order_by]
        if order_by && order_by.to_s !~ /^[a-z0-9_]+$/
          raise "invalid order by field"
        end

        if requires_lookback?
          raise "a lookback is required" unless @options[:lookback]
        end

        raise "a group ID is required" if requires_group_id?

        if filter_by_segmentation?
          unless @options[:segmentation_trait_id] &&
                   @options[:segmentation_trait_value_id]
            raise "trait and trait value ids required"
          end
        end
      end

      def select
        select = []
        select << "groups.id" if include?(:id)
        select << "groups.tracking_id" if include?(:tracking_id)

        select << "#{name_field} AS name" if include?(:name)
        if include?(:display_name)
          select <<
            "IF(
            (#{name_field} = '' OR #{name_field} IS NULL),
            CONCAT('No Name (', groups.tracking_id, ')'),
            #{name_field}
          ) AS display_name"
        end

        select << "(#{active?}) AS active" if include?(:active)

        if include?(:total_users)
          select <<
            "CAST(IFNULL(user_summary.total_users, 0) AS UNSIGNED) AS total_users"
        end
        if include?(:new_users)
          select <<
            "CAST(IFNULL(user_summary.new_users, 0) AS UNSIGNED) AS new_users"
        end
        if include?(:profile_users)
          select <<
            "CAST(IFNULL(user_summary.profile_users, 0) AS UNSIGNED) AS profile_users"
        end
        if include?(:active_users)
          select <<
            "CAST(IFNULL(user_summary.active_users, 0) AS UNSIGNED) AS active_users"
        end
        if include?(:active_users_yesterday)
          select <<
            "CAST(IFNULL(user_summary.active_users_yesterday, 0) AS UNSIGNED) AS active_users_yesterday"
        end
        if include?(:active_users_last_period)
          select <<
            "CAST(IFNULL(user_summary.active_users_last_period, 0) AS UNSIGNED) AS active_users_last_period"
        end

        # FIXME: are these correct? or should they be compared to total_users?
        if include?(:active_user_percentage)
          select <<
            "IFNULL(user_summary.active_users / user_summary.profile_users, 0.0) AS active_user_percentage"
        end
        if include?(:active_user_percentage_yesterday)
          select <<
            "IFNULL(user_summary.active_users_yesterday / user_summary.profile_users, 0.0) AS active_user_percentage_yesterday"
        end
        if include?(:active_user_percentage_last_period)
          select <<
            "IFNULL(user_summary.active_users_last_period / user_summary.profile_users, 0.0) AS active_user_percentage_last_period"
        end

        if include?(:score)
          select << "IFNULL(group_calculations.score, 0.0) AS score"
        end
        if include?(:raw_score)
          select << "IFNULL(group_calculations.raw_score, 0.0) AS raw_score"
        end
        if include?(:score_yesterday)
          select <<
            "IFNULL(group_calculations.score_yesterday, 0.0) AS score_yesterday"
        end
        if include?(:score_last_period)
          select <<
            "IFNULL(group_calculations.score_last_period, 0.0) AS score_last_period"
        end
        if include?(:score_change)
          select << "IFNULL(group_calculations.score_change, 0.0) AS score_change"
        end

        if include?(:score_trend_slope_7d)
          select << "group_calculations.score_trend_slope_7d"
        end
        if include?(:score_trend_slope_30d)
          select << "group_calculations.score_trend_slope_30d"
        end
        if include?(:score_trend_intercept_7d)
          select << "group_calculations.score_trend_intercept_7d"
        end
        if include?(:score_trend_intercept_30d)
          select << "group_calculations.score_trend_intercept_30d"
        end

        if include?(:raw_score_change_1d)
          select <<
            "IFNULL(group_calculations.raw_score, 0.0) - IFNULL(calculations_1d_ago.raw_score, 0.0) AS raw_score_change_1d"
        end
        if include?(:score_change_1d)
          select <<
            "IFNULL(group_calculations.score, 0.0) - IFNULL(calculations_1d_ago.score, 0.0) AS score_change_1d"
        end
        if include?(:score_change_7d)
          select <<
            "IFNULL(group_calculations.score, 0.0) - IFNULL(calculations_7d_ago.score, 0.0) AS score_change_7d"
        end
        if include?(:score_change_30d)
          select <<
            "IFNULL(group_calculations.score, 0.0) - IFNULL(calculations_30d_ago.score, 0.0) AS score_change_30d"
        end
        if include?(:score_change_percentage_7d)
          select << score_change_percentage_7d
        end
        if include?(:score_change_percentage_30d)
          select << score_change_percentage_30d
        end

        if include?(:first_seen)
          select <<
            "IFNULL(#{
            tenure('created_at_trait.value')
          }, user_summary.first_seen) AS first_seen"
        end

        if include?(:last_seen)
          select <<
            "
          DATE(
            CONVERT_TZ(
              FROM_UNIXTIME(group_calculations.last_seen * 86400),
              @@global.time_zone,
              '+00:00'
            )
          ) AS last_seen
        "
        end

        if include?(:last_seen_days_ago)
          select <<
            "(#{today} - group_calculations.last_seen) AS last_seen_days_ago"
        end

        select << "group_segments.segments" if include?(:segments)

        if include?(:event_count) && @options[:event_id]
          select <<
            "CAST(IFNULL(event_count.count, 0) AS UNSIGNED) AS event_count"
        end

        if include?(:scoring_profile_events)
          @args << @options[:profile_id]
          select <<
            "(SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) AS scoring_profile_events"
        end

        if include?(:overall_scored_events)
          select <<
            "CAST(IFNULL(overall_scored_events.count, 0) AS UNSIGNED) AS overall_scored_events"
        end

        if include?(:recently_scored_events)
          select <<
            "CAST(IFNULL(recently_scored_events.count, 0) AS UNSIGNED) AS recently_scored_events"
        end

        if include?(:adoption_rate_recent)
          @args << @options[:profile_id]
          select <<
            '
          IFNULL(
            recently_scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?),
            0.0
          ) AS adoption_rate_recent
        '
        end

        if include?(:adoption_rate_overall)
          @args << @options[:profile_id]
          select <<
            '
          IFNULL(
            overall_scored_events.count / (SELECT COUNT(*) FROM event_weights WHERE profile_id = ?),
            0.0
          ) AS adoption_rate_overall
        '
        end

        if include?(:blacklisted)
          select << "(blacklisted_groups.group_id IS NOT NULL) AS blacklisted"
        end

        if include?(:activation_steps)
          select.concat(
            activation_steps.each_with_index.map do |step, i|
              "(#{step}) AS activation_step_#{i}"
            end
          )
        end

        if include?(:activation_total)
          select << "#{completed_steps} AS activation_total"
        end

        if include?(:activation_rate)
          select <<
            if activation
              "ROUND((#{completed_steps}) / #{
              activation_steps.length
            }, 2) AS activation_rate"
            else
              "0.0 AS activation_rate"
            end
        end

        if include?(:incomplete_steps) && activation
          select <<
            "
          CONCAT_WS(
            ',',
            #{
            activation_steps.each_with_index.map do |step, index|
              step_type = activation.steps[index]['type']
              "IF(#{step}, null, '#{activation.steps[index][step_type]}')"
            end.join(', ')
          }
          ) AS incomplete_steps
        "
        end

        @options[:trait_ids]&.each do |trait|
          select << "group_trait_#{trait}.value AS group_trait_#{trait}"
        end

        @options[:trait_names]&.each do |trait|
          select << "group_trait_#{trait}.value AS group_trait_#{trait}"
        end

        if include?(:frequency)
          select <<
            "CONCAT(IFNULL(days_active, 0), '/#{
            @options[:lookback]
          }') AS frequency"
        end

        select << "days_active AS frequency_raw" if include?(:frequency_raw)

        select << "profile_ids" if include?(:profile_list)
        select << last_active_user_name if include?(:last_active_user_name)
        select << "top_events_90_days" if include?(:top_events_90_days)
        select << top_events_all_time if include?(:top_events_all_time)
        select << most_engaged_user_name if include?(:most_engaged_user_name)
        select << newly_active_user_list if include?(:newly_active_user_list)
        select << newly_inactive_user_list if include?(:newly_inactive_user_list)
        if include?(:recently_engaged_user_list)
          select << recently_engaged_user_list
        end
        if include?(:recently_disengaged_user_list)
          select << recently_disengaged_user_list
        end
        select << events_not_triggered if include?(:events_not_triggered)
        select << recently_engaged_events if include?(:recently_engaged_events)
        if include?(:most_engaging_events_not_used)
          select << "most_engaging_events_not_used"
        end
        if include?(:most_engaging_events_used)
          select << "most_engaging_events_used"
        end
        select << "event_usage_decreased" if include?(:event_usage_decreased)
        select << "event_usage_increased" if include?(:event_usage_increased)
        select << url if include?(:url)
        select << owner_name if include?(:owner_name)
        select << owner_email if include?(:owner_email)
        select << "contact_email" if include?(:contact_email)
        select << "contact_id" if include?(:contact_email)
        select << "contact_tracking_id" if include?(:contact_email)
        select << "user_groups.user_tracking_ids" if include?(:user_groups)

        select
      end

      def from
        "`groups`"
      end

      def joins
        joins = []

        if options?(:active) || include?(*FIELDS_THAT_NEED_CALCULATIONS)
          @args << @options[:profile_id]
          joins <<
            '
          LEFT JOIN group_calculations
            ON group_calculations.group_id = groups.id
           AND group_calculations.profile_id = ?
        '
        end

        if include?(*FIELDS_THAT_NEED_USERS) || options?(:profile_only) ||
             user_scoped_name?
          user_summary =
            UserSummary.new(
              activation_factory: @options[:activation_factory],
              group_by: :group_id,
              group_id: @options[:group_id],
              profile_id: @options[:profile_id],
              profile_only: @options[:profile_only],
              respect_blacklist: @options[:respect_blacklist],
              respect_group_blacklist: false,
              respect_user_blacklist:
                # handled elsewhere
                @options[
                  :respect_user_blacklist
                ],
              timezone: @options[:timezone],
              user_name_trait: @options[:name_trait],
              include: {
                active_users: include?(:active_users, :active_user_percentage),
                active_users_last_period:
                  include?(
                    :active_users_last_period,
                    :active_user_percentage_last_period
                  ),
                active_users_yesterday:
                  include?(
                    :active_users_yesterday,
                    :active_user_percentage_yesterday
                  ),
                first_seen: include?(:first_seen),
                name:
                  user_scoped_name? && (include?(:display_name, :name) || @options[:matches]),
                new_users: include?(:new_users) || @options[:new],
                profile_users:
                  include?(:profile_users) || options?(:profile_only, :new),
                total_users: include?(:total_users)
              }
            )

          @args.concat(user_summary.args)
          joins <<
            "LEFT JOIN (#{
            user_summary.sql
          }) user_summary ON user_summary.group_id = groups.id"
        end

        if include?(:segments)
          @args << @options[:profile_id]
          joins <<
            "
          LEFT JOIN (
            SELECT group_id, GROUP_CONCAT(segment_id) AS segments
            FROM segment_current_groups
            WHERE profile_id = ?
              #{
            inline_group_filter
          }
            GROUP BY 1
          ) group_segments ON group_segments.group_id = groups.id
        "
        end
        if include?(:raw_score_change_1d)
          joins <<
            calculations_over_time_join(:group, 1, as: :calculations_1d_ago)
        end
        if include?(:score_change_1d)
          joins <<
            calculations_over_time_join(:group, 1, as: :calculations_1d_ago)
        end
        if include?(:score_change_7d, :score_change_percentage_7d)
          joins <<
            calculations_over_time_join(:group, 7, as: :calculations_7d_ago)
        end
        if include?(:score_change_30d, :score_change_percentage_30d)
          joins <<
            calculations_over_time_join(:group, 30, as: :calculations_30d_ago)
        end

        if (include?(:display_name, :name) || @options[:matches]) &&
             !user_scoped_name?
          joins << trait_join(:group, @options[:name_trait], as: :name_trait)
        end

        if include?(:first_seen)
          joins << trait_join(:group, "created_at", as: :created_at_trait)
        end

        if @options[:event_id]
          @args << @options[:profile_id]

          @args << @options[:event_id]
          event_lookback = @options[:event_lookback].to_i

          @args << event_lookback if event_lookback
          joins <<
            "
          LEFT JOIN (
            SELECT group_id, SUM(count) AS count
            FROM user_event_counts_#{
            event_lookback ? 'by_day' : 'all_time'
          }
            INNER JOIN user_groups USING (user_id)
            INNER JOIN profile_users USING (user_id)
            WHERE profile_id = ?
              AND event_id = ?
              #{
            "AND days_since_epoch >= #{today} - ?" if event_lookback
          }
              #{inline_group_filter}
              #{
            inline_user_blacklist_antijoin
          }
            GROUP BY 1
          ) event_count ON event_count.group_id = groups.id
        "
        end

        if include?(:overall_scored_events, :adoption_rate_overall)
          @args << @options[:profile_id]
          joins <<
            "
          LEFT JOIN (
            SELECT group_id, COUNT(DISTINCT event_id) AS count
            FROM user_event_counts_all_time
            INNER JOIN event_weights USING (event_id)
            INNER JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              #{
            inline_group_filter
          }
              #{
            inline_user_blacklist_antijoin
          }
            GROUP BY 1
          ) overall_scored_events ON overall_scored_events.group_id = groups.id
        "
        end

        if include?(:recently_scored_events, :adoption_rate_recent)
          @args << @options[:profile_id]
          @args << @options[:adoption_lookback]
          joins <<
            "
          LEFT JOIN (
            SELECT group_id, COUNT(DISTINCT event_id) AS count
            FROM user_event_counts_by_day
            INNER JOIN event_weights USING (event_id)
            INNER JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              AND days_since_epoch >= #{
            today
          } - ?
              #{inline_group_filter}
              #{
            inline_user_blacklist_antijoin
          }
            GROUP BY 1
          ) recently_scored_events ON recently_scored_events.group_id = groups.id
        "
        end

        if (@options[:respect_blacklist] && @options[:respect_group_blacklist]) ||
             include?(:blacklisted)
          joins <<
            "LEFT JOIN (#{
            blacklisted_groups
          }) blacklisted_groups ON blacklisted_groups.group_id = groups.id"
        end

        if requires_activation && activation
          activation.step_filters.each_with_index do |filter_tree, i|
            @args.concat(filter_tree.args)
            joins <<
              "
            LEFT JOIN (
              #{
              filter_tree.sql
            }
            ) activation_step_#{i} ON activation_step_#{
              i
            }.group_id = groups.id
          "
          end
        end

        @options[:trait_ids]&.each do |trait|
          joins << trait_join_by_id(:group, trait, as: "group_trait_#{trait}")
        end

        @options[:trait_names]&.each do |trait|
          joins << trait_join(:group, trait, as: "group_trait_#{trait}")
        end

        if include?(:frequency, :frequency_raw)
          included = @options[:no_profiling] ? frequency_join_without_profile : frequency_join
          joins << included
        end

        joins << profile_list_join if include?(:profile_list)
        joins << last_active_user_name_join if include?(:last_active_user_name)
        joins << most_engaged_user_name_join if include?(:most_engaged_user_name)
        joins << newly_active_user_list_join if include?(:newly_active_user_list)
        if include?(:newly_inactive_user_list)
          joins << newly_inactive_user_list_join
        end
        if include?(:recently_engaged_user_list)
          joins << recently_engaged_user_list_join
        end
        if include?(:recently_disengaged_user_list)
          joins << recently_disengaged_user_list_join
        end
        if include?(:recently_engaged_events)
          joins << recently_engaged_events_join
        end
        joins << most_engaging_events_used if include?(:most_engaging_events_used)
        if include?(:most_engaging_events_not_used)
          joins << most_engaging_events_not_used
        end
        joins << owner_name_trait_join if include?(:owner_name)
        joins << owner_email_trait_join if include?(:owner_email)
        joins << contact_email_join if include?(:contact_email)
        joins << email_sent_join if @options[:email_sent]
        joins << user_groups_join if include?(:user_groups)

        joins
      end

      def where
        where = []

        where << "groups.id #{is_in(@options[:group_id])}" if @options[:group_id]

        if @options[:segment_id]
          @args << @options[:segment_id]
          @args << @options[:profile_id]
          where <<
            "groups.id IN (SELECT group_id FROM segment_current_groups WHERE segment_id = ? AND profile_id = ?)"
        end

        where << "(#{score_has_changed?})" if @options[:score_has_changed]

        if @options[:matches]
          fields = %w[groups.tracking_id] + [name_field]
          clauses =
            fields.map do |field|
              @args << @options[:matches]
              "LOWER(#{field}) LIKE LOWER(CONCAT('%', ?, '%'))"
            end

          where << "(#{clauses.join(' OR ')})"
        end

        if @options[:semijoin]
          @args.concat(@options[:semijoin_args] || [])
          where << "groups.id IN (#{@options[:semijoin]})"
        end

        if @options[:respect_blacklist] && @options[:respect_group_blacklist]
          where << "NOT IFNULL(blacklisted_groups.group_id, FALSE)"
        end

        where << "(#{active?})" if @options[:active]
        where << "user_summary.profile_users > 0" if @options[:profile_only]

        if @options[:new]
          where << "user_summary.new_users > 0"
          where << "user_summary.new_users = user_summary.profile_users"
        end

        where << "event_count.count > 0" if @options[:event_id]

        where << "score_change != 0" if @options[:score_changed]
        where << "#{score_has_changed?}" if @options[:raw_score_changed]
        where << where_steps_include if @options[:steps_include]&.any?
        where << where_steps_exclude if @options[:steps_exclude]&.any?

        if @options[:activation_filter]
          where <<
            "(#{
            activation_steps.map { |step| "CAST(#{step} AS UNSIGNED)" }.join(
              ' + '
            )
          }) IN (#{@options[:activation_filter].join(',')})"
        end

        if filter_by_segmentation?
          if @options[:segmentation_trait_value_id] == "0"
            @args << @options[:segmentation_trait_id]
            @args << @options[:segmentation_trait_id]
            @args << @options[:segmentation_limit]

            where <<
              '
            groups.id IN (
              SELECT group_id
              FROM group_trait_values
              WHERE trait_id = ? AND last_value_id NOT IN (
                SELECT top_groups.trait_value_id
                FROM (
                  SELECT
                    CAST(IFNULL(count(trait_values.value), 0) AS UNSIGNED) AS occurrence,
                    trait_values.id AS trait_value_id
                  FROM group_traits
                  INNER JOIN group_trait_values ON group_trait_values.trait_id = group_traits.id AND group_trait_values.trait_id = ?
                  INNER JOIN trait_values ON trait_values.id = last_value_id
                  WHERE value IS NOT NULL AND value != ""
                  GROUP BY trait_values.id, trait_values.value
                  ORDER BY occurrence DESC LIMIT ?
                ) AS top_groups
              )
            )
          '
          else
            @args << @options[:segmentation_trait_value_id]
            @args << @options[:segmentation_trait_id]

            where <<
              '
            groups.id IN (
              SELECT group_trait_values.group_id
              FROM group_traits
              INNER JOIN group_trait_values ON group_trait_values.last_value_id = ? AND group_trait_values.trait_id = ?
            )
          '
          end
        end
        where << email_sent_where if @options[:email_sent]

        if @options[:custom_filter]
          filter_tree = custom_filter

          @args.concat(filter_tree.args)

          # Simplest way to get the custom filter to work
          # most likely not the most effecient...
          # might be better to add this as a join
          # or possibly use the filter tree only
          where << "groups.id IN (#{filter_tree.sql})"
        end

        where
      end

      def order
        order = []
        field = @options[:order_by]
        order << "#{converted_field(field)} #{@options[:desc] ? 'DESC' : ''}" if field
        order << %w[groups.id] if @options[:implicit_sort] && !single_group?
        order
      end

    private

      def  data_mapping
        { "float": "DECIMAL(16,3)", "integer": "SIGNED", "datetime": "DATETIME", "percentage": "DECIMAL(16,6)" }
      end

      def converted_field(field)
        data_type = data_type(field)
        if data_type.present? && data_type != "string" && data_mapping[data_type.to_sym].present?
          "CAST(#{field} AS #{data_mapping[data_type.to_sym]} )"
         else
           field
        end
      end

      def data_type(field)
        if @options[:data_types].present?
          field_id = field.to_s.split("_")&.last
          row = @options[:data_types].find { |data| data["id"] == field_id.to_i && data["scope"] == "group" }
          row&.dig("data_type")
        end
      end

      def contact_email
        "contact_email"
      end

      def contact_email_target
        return :first_seen if @options[:include][:contact_email].to_sym == :first_created
        return :email if @options[:include][:contact_email].to_sym == :custom
        @options[:include][:contact_email]
      end

      def contact_email_desc?
        @options[:include][:contact_email].to_sym != :first_created
      end

      def contact_email_join
        users =
          Users.new(
            activation_factory: @options[:activation_factory],
            desc: contact_email_desc?,
            include: {
              id: true,
              tracking_id: true,
              email: true,
              group_id: true,
              contact_email_target.to_sym => true,
            },
            order_by: contact_email_target,
            profile_id: @options[:profile_id],
            profile_only: @options[:profile_only],
            timezone: @options[:timezone],
            custom_filter: @options[:contact_email_filter]
          )

        # @TODO chris
        # allow for multiple users to be selected
        # update the consuming code to take more than one person
        @args.concat(users.args)
        %[LEFT JOIN (
          SELECT
            GROUP_CONCAT(id) as contact_id,
            GROUP_CONCAT(tracking_id) as contact_tracking_id,
            GROUP_CONCAT(email) AS contact_email,
            group_id
          FROM (#{users.sql}) u
          GROUP BY group_id
          ORDER BY #{contact_email_target} #{contact_email_desc? ? 'DESC' : 'ASC'}
        ) contact_email_user ON contact_email_user.group_id = groups.id]
      end

      def events_not_triggered
        "events_not_triggered"
      end

      def most_engaging_events_not_used
        query =
          MostEngagingEvents.new(
            lookback: @options[:lookback],
            not_used: true,
            profile_id: @options[:profile_id]
          )
        sql = query.sql
        @args.concat(query.args)
        "LEFT JOIN (#{
        sql
      }) most_engaging_events_not_used
        ON most_engaging_events_not_used.group_id = groups.id"
      end

      def most_engaging_events_used
        query =
          MostEngagingEvents.new(
            lookback: @options[:lookback], profile_id: @options[:profile_id]
          )
        sql = query.sql
        @args.concat(query.args)
        "LEFT JOIN (#{
        sql
      }) most_engaging_events
        ON most_engaging_events.group_id = groups.id"
      end

      def owner_email
        "owner_email_trait.value AS owner_email"
      end

      def owner_email_trait
        @options[:owner_email_trait].to_sym
      end

      def owner_email_trait_join
        trait_join(:group, owner_email_trait, as: :owner_email_trait)
      end

      def owner_name
        # @options[:set_owner_manually] ? "COALESCE(groups.owner_id, 'Manual Owner') AS owner_id" :  "COALESCE(owner_name_trait.value, 'No Owner') AS owner_name"
        "COALESCE(owner_name_trait.value, 'No Owner') AS owner_name"
      end

      def owner_name_trait
        @options[:owner_name_trait].to_sym
      end

      def owner_name_trait_join
        trait_join(:group, owner_name_trait, as: :owner_name_trait)
      end

      def recently_engaged_user_list
        "recently_engaged_user_list"
      end

      def recently_engaged_user_list_join
        users =
          Users.new(
            limit: 3,
            order_by: :score_change,
            profile_id: @options[:profile_id],
            recently_engaged: true,
            timezone: @options[:timezone],
            include: {
              email: true, group_id: true, name: true, score_change: true
            }
          )

        @args.concat(users.args)
        "LEFT JOIN (
          SELECT
            GROUP_CONCAT(
              IF(name IS NULL OR name = '', email, name) ORDER BY score_change DESC
            ) recently_engaged_user_list, group_id
          FROM (#{
        users.sql
      }) u
          GROUP BY group_id
        ) recently_engaged_users_by_group ON recently_engaged_users_by_group.group_id = groups.id"
      end

      def recently_disengaged_user_list
        "recently_disengaged_user_list"
      end

      def recently_disengaged_user_list_join
        users =
          Users.new(
            limit: 3,
            desc: false,
            order_by: :score_change,
            profile_id: @options[:profile_id],
            recently_disengaged: true,
            timezone: @options[:timezone],
            include: {
              email: true, group_id: true, name: true, score_change: true
            }
          )

        @args.concat(users.args)
        "LEFT JOIN (
          SELECT
            GROUP_CONCAT(
              IF(name IS NULL OR name = '', email, name) ORDER BY score_change DESC
            ) recently_disengaged_user_list, group_id
          FROM (#{
        users.sql
      }) u
          GROUP BY group_id
        ) recently_disengaged_users_by_group ON recently_disengaged_users_by_group.group_id = groups.id"
      end

      def newly_active_user_list
        "newly_active_user_list"
      end

      def newly_active_user_list_join
        users =
          Users.new(
            newly_active: true,
            profile_id: @options[:profile_id],
            timezone: @options[:timezone],
            include: { group_id: true, email: true, name: true }
          )

        @args.concat(users.args)
        "LEFT JOIN (
          SELECT GROUP_CONCAT(IF(name IS NULL OR name = '', email, name)) newly_active_user_list, group_id
          FROM (#{
        users.sql
      }) u
          GROUP BY group_id
        ) newly_active_users_by_group ON newly_active_users_by_group.group_id = groups.id"
      end

      def newly_inactive_user_list
        "newly_inactive_user_list"
      end

      def newly_inactive_user_list_join
        users =
          Users.new(
            newly_inactive: true,
            profile_id: @options[:profile_id],
            timezone: @options[:timezone],
            include: { group_id: true, email: true, name: true }
          )

        @args.concat(users.args)
        "LEFT JOIN (
          SELECT GROUP_CONCAT(IF(name IS NULL OR name = '', email, name)) newly_inactive_user_list, group_id
          FROM (#{
        users.sql
      }) u
          GROUP BY group_id
        ) newly_inactive_users_by_group ON newly_inactive_users_by_group.group_id = groups.id"
      end

      def single_group?
        @options[:group_id] && !@options[:group_id].is_a?(Array)
      end

      def user_scoped_name?
        include?(:display_name, :name) && @options[:name_trait_scope] == :user
      end

      def score_has_changed?
        # - Checking for only users with changes in their scores.
        %[
        (
          group_calculations.raw_score IS NOT NULL
          AND
          IFNULL(group_calculations.raw_score, 0.0) - IFNULL(calculations_1d_ago.raw_score, 0.0) >= 0.1
        )
      ]
      end

      def name_field
        user_scoped_name? ? "user_summary.name" : "name_trait.value"
      end

      def inline_user_blacklist_antijoin
        unless @options[:respect_blacklist] && @options[:respect_user_blacklist]
          return
        end

        "AND user_id NOT IN (#{blacklisted_users})"
      end

      def inline_group_filter
        # this is a performance optimization for nested subqueries
        # if we're only after rows for a selection of groups, we can manually push down the group ID filter
        return unless @options[:group_id]

        "AND group_id #{is_in(@options[:group_id])}"
      end

      def active?
        # a group is considered active if:
        # - they have a non-zero score (i.e. did a scored event within the lookback period), OR
        # - they've done a scored event today
        "IFNULL(group_calculations.score > 0, FALSE) || group_calculations.last_seen = #{
        today
      }"
      end

      def activation
        @activation ||=
          @options[:activation_factory].group_activation(@options[:profile_id])
      end

      def activation_steps
        return [] unless activation

        Array.new(activation.steps.length) do |i|
          "activation_step_#{i}.group_id IS NOT NULL"
        end
      end

      def email_sent_join
        @args << @options[:profile_id]
        %[LEFT JOIN (
          SELECT group_id, COUNT(*) AS count
          FROM user_event_counts_all_time
            INNER JOIN profile_users USING (user_id)
            INNER JOIN user_groups USING (user_id)
            INNER JOIN events ON event_id = events.id
          WHERE name = 'sherlock_email_sent:#{@options[:email_sent]}'
            AND profile_id = ?
          GROUP BY group_id
       ) AS email_sent ON email_sent.group_id = groups.id]
      end

      def email_sent_where
        %[email_sent.count IS NULL OR email_sent.count = 0]
      end
      def frequency_join_without_profile
        @args << today - lookback
        @args << today
        @args << group_id if group_id?
        "LEFT JOIN (
        SELECT
          COUNT(DISTINCT #{
        today
      } - days_since_epoch) AS days_active,
          group_id
        FROM user_event_counts_by_day
          INNER JOIN user_groups USING (user_id)
        WHERE days_since_epoch BETWEEN ? AND ?
          #{
        'AND group_id = ?' if group_id?
      }
        GROUP BY group_id
      ) frequency ON frequency.group_id = groups.id"
      end
      def frequency_join
        @args << @options[:profile_id]
        @args << today - lookback
        @args << today
        @args << group_id if group_id?
        "LEFT JOIN (
        SELECT
          COUNT(DISTINCT #{
        today
      } - days_since_epoch) AS days_active,
          group_id
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          INNER JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND days_since_epoch BETWEEN ? AND ?
          #{
        'AND group_id = ?' if group_id?
      }
        GROUP BY group_id
      ) frequency ON frequency.group_id = groups.id"
      end

      def lookback
        @options[:lookback] - 1
      end

      def group_id
        @options[:group_id]
      end

      def group_id?
        @options[:group_id].present?
      end

      def profile_list_join
        'LEFT JOIN (
          SELECT GROUP_CONCAT(DISTINCT profile_id) profile_ids, group_id
          FROM user_groups
            INNER JOIN profile_users USING (user_id)
          GROUP BY group_id
        ) profiles ON groups.id = profiles.group_id
      '
      end

      def last_active_user_name_join
        user_join = user_sql
        @args << @options[:profile_id]
        @args << @options[:group_id]
        "LEFT JOIN #{
        user_join
      } active_user ON active_user.id = (
          SELECT user_id
          FROM user_calculations
            INNER JOIN user_groups USING (user_id)
          WHERE profile_id = ?
          AND group_id = ?
          ORDER BY last_seen DESC
          LIMIT 1
        )"
      end

      def last_active_user_name
        "IF(active_user.name IS NULL OR active_user.name = '', active_user.email, active_user.name) last_active_user_name"
      end

      def user_sql
        query =
          Users.new(
            include: { id: true, email: true, name: true },
            profile_id: @options[:profile_id]
          )
        @args.concat(query.args)
        "(#{query.sql})"
      end

      def top_events_all_time
        @args << @options[:profile_id]
        '
        (
          SELECT GROUP_CONCAT(name)
          FROM (
            SELECT name, SUM(count) count
            FROM user_event_counts_all_time
              INNER JOIN profile_users USING (user_id)
              INNER JOIN user_groups USING (user_id)
              INNER JOIN events ON event_id = events.id
              INNER JOIN event_weights USING (event_id)
            WHERE event_weights.profile_id = ?
            GROUP BY name
            ORDER BY count DESC, name ASC
            LIMIT 5
          ) grouped_names
        ) top_events_all_time
      '
      end

      def where_steps_include
        @options[:steps_include].map do |step_index|
          "activation_step_#{step_index}.group_id IS NOT NULL"
        end
      end

      def where_steps_exclude
        @options[:steps_exclude].map do |step_index|
          "activation_step_#{step_index}.group_id IS NULL"
        end
      end

      def requires_activation
        include?(
          :activation_rate,
          :activation_steps,
          :activation_total,
          :incomplete_steps,
          :steps_exclude,
          :steps_include
        ) ||
          options?(:activation_filter)
      end

      def requires_group_id?
        include?(
          :last_active_user_name,
          :most_engaged_user_name,
          :newly_active_user_list,
          :newly_inactive_user_list
        ) &&
          !options?(:group_id)
      end

      def completed_steps
        "(#{
        activation_steps.map { |step| "CAST(#{step} AS UNSIGNED)" }.join(' + ')
      })"
      end

      def most_engaged_user_name
        "IF(engaged_user.name IS NULL OR engaged_user.name = '', engaged_user.email, engaged_user.name) most_engaged_user_name"
      end

      def most_engaged_user_name_join
        user_join = user_sql
        @args << @options[:profile_id]
        @args << @options[:group_id]
        "LEFT JOIN #{
        user_join
      } engaged_user ON engaged_user.id = (
          SELECT user_id
          FROM user_calculations
            INNER JOIN user_groups USING (user_id)
          WHERE profile_id = ? AND group_id = ?
          ORDER BY score DESC
          LIMIT 1
      )"
      end

      def recently_engaged_events
        "recently_engaged_events"
      end

      def recently_engaged_events_join
        query = RecentlyEngagedEvents.new(profile_id: @options[:profile_id])
        sql = query.sql
        @args.concat(query.args)

        "LEFT JOIN (#{
        sql
      }) top_five_recently_engaged_events
        ON top_five_recently_engaged_events.group_id = groups.id"
      end

      def requires_lookback?
        include?(
          :frequency,
          :frequency_raw,
          :most_engaging_events_not_used,
          :most_engaging_events_used
        )
      end

      def filter_by_segmentation?
        @options[:segmentation_trait_id] || @options[:segmentation_trait_value_id]
      end

      def score_change_percentage_7d
        '(IFNULL(group_calculations.score, 0.0) - IFNULL(calculations_7d_ago.score, 0.0))
        / IFNULL(calculations_7d_ago.score, 1) AS score_change_percentage_7d'
      end

      def score_change_percentage_30d
        '(IFNULL(group_calculations.score, 0.0) - IFNULL(calculations_30d_ago.score, 0.0))
        / IFNULL(calculations_30d_ago.score, 1) AS score_change_percentage_30d'
      end

      def url
        "CONCAT('https://app.sherlockscore.com/scores/#{
        @options[:profile_id]
      }/accounts/', groups.id) AS url"
      end

      def user_groups_join
        'LEFT JOIN (
          SELECT GROUP_CONCAT(DISTINCT tracking_id) user_tracking_ids, group_id
          FROM user_groups
          LEFT JOIN users ON users.id = user_groups.user_id
          GROUP BY group_id
        ) user_groups ON user_groups.group_id = groups.id
      '
      end

      def custom_filter
        ::FilterTree::Filter.from_type(
          scope: "group",
          timezone: @timezone,
          profile_id: @options[:profile_id],
          **@options[:custom_filter].deep_symbolize_keys,
        )
      end
  end
end
