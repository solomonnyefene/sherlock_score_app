module Query
  class GroupSummary < ::Query::Query
    protected

    def defaults
      {
        # Whether to filter out groups that aren't part of the profile. A group is part of the
        # profile if it has at least one non-blacklisted user that's part of the profile. If this
        # is false, groups outside the profile are included but have NULL scores
        profile_only: false,

        # Only include active groups (with at least one active user)
        active: false,

        # Profile ID to use when fetching scores and other profile-scoped calculations (e.g. last_seen)
        profile_id: nil,

        # Only include groups that are part of this segment
        segment_id: nil,

        # Only include the following group(s). The value can be a single group ID or array of group IDs
        group_id: nil,

        # Lookback to use when calculating adoption rate
        adoption_lookback: nil,

        # Whether to omit blacklisted users/groups
        respect_blacklist: true, # takes precedence over the following two flags
        respect_user_blacklist: true,
        respect_group_blacklist: true,

        # Optional field to group by
        group_by: nil,

        # Factory for activations
        activation_factory: nil,

        # Array of valid completed activation steps to filter groups [0, 1, 2...]
        activation_filter: nil,

        # Fields to include in the output
        include: {
          total_groups: true,
          active_groups: true,
          active_groups_yesterday: true,
          active_groups_last_period: true,
          avg_score: true,
          avg_score_yesterday: true,
          avg_score_last_period: true,
          avg_active_users: true,
          avg_active_users_yesterday: true,
          avg_active_users_last_period: true,
          avg_active_users_percentage: true,
          avg_active_users_percentage_yesterday: true,
          avg_active_users_percentage_last_period: true,
          avg_overall_adoption_rate: true,
          avg_adoption_rate: true,
          avg_activation_steps: false,
          activation_steps: false
        }
      }
    end

    def select
      select = []

      select << 'COUNT(*) AS total_groups' if include?(:total_groups)

      select << count_where('active', as: 'active_groups') if include?(:active_groups)
      select << count_where('active_users_yesterday > 0', as: 'active_groups_yesterday') if include?(:active_groups_yesterday)
      select << count_where('active_users_last_period > 0', as: 'active_groups_last_period') if include?(:active_groups_last_period)

      select << avg('score', where: 'score > 0', as: 'avg_score') if include?(:avg_score)
      select << avg('score_yesterday', where: 'score_yesterday > 0', as: 'avg_score_yesterday') if include?(:avg_score_yesterday)
      select << avg('score_last_period', where: 'score_last_period > 0', as: 'avg_score_last_period') if include?(:avg_score_last_period)

      select << avg('active_users', where: 'active_users > 0', as: 'avg_active_users') if include?(:avg_active_users)
      select << avg('active_users_yesterday', where: 'active_users_yesterday > 0', as: 'avg_active_users_yesterday') if include?(:avg_active_users_yesterday)
      select << avg('active_users_last_period', where: 'active_users_last_period > 0', as: 'avg_active_users_last_period') if include?(:avg_active_users_last_period)

      if include?(:avg_active_users_percentage)
        select << avg('active_user_percentage', where: 'active_users > 0', as: 'avg_active_users_percentage')
      end
      if include?(:avg_active_users_percentage_yesterday)
        select << avg('active_user_percentage_yesterday', where: 'active_users_yesterday > 0', as: 'avg_active_users_percentage_yesterday')
      end
      if include?(:avg_active_users_percentage_last_period)
        select << avg('active_user_percentage_last_period', where: 'active_users_last_period > 0', as: 'avg_active_users_percentage_last_period')
      end

      if include?(:avg_overall_adoption_rate)
        select << %(
          IFNULL(
            AVG(IF(active_users > 0, overall_scored_events, NULL)) /
              scoring_profile_events
          , 0.0) AS avg_overall_adoption_rate
        )
      end
      if include?(:avg_adoption_rate)
        select << %(
          IFNULL(
            AVG(IF(active_users > 0, recently_scored_events, NULL)) /
              scoring_profile_events
          , 0.0) AS avg_adoption_rate
        )
      end

      if include?(:activation_steps)
        select << "#{activation_steps.length} AS activation_steps"
      end

      select.concat(average_activation_steps) if include?(:avg_activation_steps)

      select << avg('activation_rate', as: 'avg_activation_rate') if include?(:avg_activation_rate)

      select << avg('frequency_raw', as: 'frequency') if include?(:frequency)

      select
    end

    def from
      group_query = Groups.new(
        activation_factory: @options[:activation_factory],
        activation_filter: @options[:activation_filter],
        active: @options[:active],
        adoption_lookback: @options[:adoption_lookback],
        group_id: @options[:group_id],
        implicit_sort: false,
        lookback: @options[:lookback],
        profile_id: @options[:profile_id],
        profile_only: @options[:profile_only],
        respect_blacklist: @options[:respect_blacklist],
        respect_group_blacklist: @options[:respect_group_blacklist],
        respect_user_blacklist: @options[:respect_user_blacklist],
        segment_id: @options[:segment_id],
        semijoin: @options[:semijoin],
        semijoin_args: @options[:semijoin_args],
        steps_exclude: @options[:steps_exclude],
        steps_include: @options[:steps_include],
        timezone: @options[:timezone],
        include: {
          activation_rate: include?(:avg_activation_rate),
          activation_steps: include?(:avg_activation_steps),
          active: include?(:active_groups),
          active_user_percentage: include?(:avg_active_users_percentage),
          active_user_percentage_last_period: include?(:avg_active_users_percentage_last_period),
          active_user_percentage_yesterday: include?(:avg_active_users_percentage_yesterday),
          active_users: include?(:avg_active_users, :avg_activation_rate, :avg_adoption_rate),
          active_users_last_period: include?(:active_groups_last_period, :avg_active_users_last_period),
          active_users_yesterday: include?(:active_groups_yesterday, :avg_active_users_yesterday),
          frequency_raw: include?(:frequency),
          id: include?(:total_groups),
          overall_scored_events: include?(:avg_overall_adoption_rate),
          recently_scored_events: include?(:avg_adoption_rate),
          score: include?(:avg_score),
          score_last_period: include?(:avg_score_last_period),
          score_yesterday: include?(:avg_score_yesterday),
          scoring_profile_events: include?(:avg_adoption_rate, :avg_overall_adoption_rate)
        }
      )

      @args.concat(group_query.args)
      "(#{group_query.sql}) group_list"
    end

    private

    def activation
      @activation ||= @options[:activation_factory].group_activation(@options[:profile_id])
    end

    def activation_steps
      return [] unless activation

      Array.new(activation.steps.length) { |i| "activation_step_#{i}.user_id IS NOT NULL" }
    end

    # Private: Provides the SQL for the avg_activation_steps field.
    #
    #          This creates a column for each step in the associated
    #          activation factory with a Float representing the percentage of
    #          groups who have completed the step.
    #
    # Returns String
    def average_activation_steps
      activation_steps
        .each_with_index
        .map do |_step, i|
          "ROUND(avg(activation_step_#{i}), 2) AS avg_activation_step_#{i}"
        end
    end
  end
end
