module Query
  class UserSummary < ::Query::Query
    protected

      def defaults
        {
          # Whether to filter out users that aren't part of the profile. If this is false,
          # users outside the profile are included but have NULL scores
          profile_only: false,

          # Profile ID to use when fetching scores and other profile-scoped calculations (e.g. last_seen)
          profile_id: nil,

          # Only include active users (with current score > 0)
          active: false,

          # Only include users that are part of this segment
          segment_id: nil,

          # Only include users that are part of this group
          group_id: nil,

          # Lookback to use when calculating adoption rate
          adoption_lookback: nil,

          # Whether to omit blacklisted users/groups
          respect_blacklist: true, # takes precedence over the following two flags
          respect_user_blacklist: true,
          respect_group_blacklist: true,

          # The trait to use when determining the user's name
          user_name_trait: "name",

          # Optional field to group by
          group_by: nil,

          # Factory for activations
          activation_factory: nil,

          # Array of valid completed activation steps to filter users [0, 1, 2...]
          activation_filter: nil,

          # Segmentation breakdown
          segmentation_trait_id: nil,
          segmentation_trait_value_id: nil,
          segmentation_limit: 9,

          # Fields to include in the output
          include: {
            total_users: true,
            new_users: false,
            profile_users: false,
            active_users: false,
            active_users_yesterday: false,
            active_users_last_period: false,
            avg_score: false,
            avg_score_yesterday: false,
            avg_score_last_period: false,
            avg_unique_events: false,
            activation_steps: false,
            first_seen: false,
            last_seen: false,
            avg_overall_adoption_rate: false,
            avg_adoption_rate: false,
            avg_activation_rate: false,
            avg_activation_steps: false,
            frequency: false
          }
        }
      end

      def select
        select = []

        select << @options[:group_by].to_s if @options[:group_by]

        select << "COUNT(*) AS total_users" if include?(:total_users)

        select << "COUNT(profile_id) AS profile_users" if include?(:profile_users)

        select << count_where("new", as: "new_users") if include?(:new_users)

        select << count_where("active", as: "active_users") if include?(:active_users)
        select << count_where("score_yesterday > 0", as: "active_users_yesterday") if include?(:active_users_yesterday)
        select << count_where("score_last_period > 0", as: "active_users_last_period") if include?(:active_users_last_period)

        select << "MIN(name) AS name" if include?(:name)

        select << avg("score", where: "score > 0", as: "avg_score") if include?(:avg_score)
        select << avg("score_yesterday", where: "score_yesterday > 0", as: "avg_score_yesterday") if include?(:avg_score_yesterday)
        select << avg("score_last_period", where: "score_last_period > 0", as: "avg_score_last_period") if include?(:avg_score_last_period)

        select << avg("overall_scored_events", where: "active", as: "avg_unique_events") if include?(:avg_unique_events)

        select << "MIN(user_list.first_seen) AS first_seen" if include?(:first_seen)
        select << "MAX(user_list.last_seen) AS last_seen" if include?(:last_seen)

        if include?(:avg_overall_adoption_rate)
          select << %(
          IFNULL(
            AVG(IF(active, overall_scored_events, NULL)) /
              scoring_profile_events
          , 0.0) AS avg_overall_adoption_rate
        )
        end
        if include?(:avg_adoption_rate)
          select << %(
          IFNULL(
            AVG(IF(active, recently_scored_events, NULL)) /
              scoring_profile_events
          , 0.0) AS avg_adoption_rate
        )
        end

        if include?(:activation_steps)
          select << "#{activation_steps.length} AS activation_steps"
        end

        select.concat(average_activation_steps) if include?(:avg_activation_steps)
        select << avg("activation_rate", as: "avg_activation_rate") if include?(:avg_activation_rate)
        select << avg(:frequency_raw, as: :frequency) if include?(:frequency)

        select
      end

      def from
        user_query = Users.new(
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
          segmentation_limit: @options[:segmentation_limit],
          segmentation_trait_id: @options[:segmentation_trait_id],
          segmentation_trait_value_id: @options[:segmentation_trait_value_id],
          semijoin: @options[:semijoin],
          semijoin_args: @options[:semijoin_args],
          steps_exclude: @options[:steps_exclude],
          steps_include: @options[:steps_include],
          timezone: @options[:timezone],
          user_name_trait: @options[:user_name_trait],
          include: {
            activation_rate: include?(:avg_activation_rate),
            activation_steps: include?(:avg_activation_steps),
            active: include?(:active_users, :avg_unique_events, :avg_adoption_rate, :avg_overall_adoption_rate),
            first_seen: include?(:first_seen),
            frequency_raw: include?(:frequency),
            group_id: @options[:group_by] == :group_id,
            id: include?(:total_users),
            last_seen: include?(:last_seen),
            name: include?(:name),
            new: include?(:new_users),
            overall_scored_events: include?(:avg_unique_events, :avg_overall_adoption_rate),
            profile_id: include?(:profile_users),
            recently_scored_events: include?(:avg_adoption_rate),
            score: include?(:avg_score),
            score_last_period: include?(:active_users_last_period, :avg_score_last_period),
            score_yesterday: include?(:active_users_yesterday, :avg_score_yesterday),
            scoring_profile_events: include?(:avg_adoption_rate, :avg_overall_adoption_rate)
          }
        )

        @args.concat(user_query.args)
        "(#{user_query.sql}) user_list"
      end

    private

      def activation
        @activation ||= @options[:activation_factory].user_activation(@options[:profile_id])
      end

      def activation_steps
        return [] unless activation

        Array.new(activation.steps.length) { |i| "activation_step_#{i}.user_id IS NOT NULL" }
      end

      # Private: Provides the SQL for the avg_activation_steps field.
      #
      #          This creates a column for each step in the associated
      #          activation factory with a Float representing the percentage of
      #          users who have completed the step.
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
