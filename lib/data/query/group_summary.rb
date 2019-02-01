module Query
  class GroupSummary < ::Query::Query
    protected

    def defaults
      {
        # Whether to filter out groups that aren't part of the profile. A group is part of the
        # profile if it has at least one non-blacklisted user that's part of the profile. If this
        # is false, groups outside the profile are included but have NULL scores
        profile_groups_only: false,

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

        # Fields to include in the output
        include: {
          total_users: true,
          new_users_today: false,
          profile_users: false,
          active_users: false,
          active_users_yesterday: false,
          total_score: false,
          avg_score: false,
          avg_score_yesterday: false,
          avg_score_last_period: false,
          avg_unique_events: false,
          first_seen: false,
          last_seen: false,
          avg_overall_adoption_rate: false,
          avg_adoption_rate: false,
        }
      }
    end

    def select
      select = []

      select << 'COUNT(*) AS total_groups' if include?(:total_groups)

      select
    end

    def from
      group_query = Groups.new(
        profile_groups_only: @options[:profile_groups_only],
        profile_id: @options[:profile_id],
        active: @options[:active],
        segment_id: @options[:segment_id],
        group_id: @options[:group_id],
        respect_blacklist: @options[:respect_blacklist],
        respect_user_blacklist: @options[:respect_user_blacklist],
        respect_group_blacklist: @options[:respect_group_blacklist],
        adoption_lookback: @options[:adoption_lookback],
        timezone: @options[:timezone],
        implicit_sort: false,
        include: {
          id: include?(:total_groups)
        }
      )

      @args.concat(group_query.args)
      "(#{group_query.sql}) group_list"
    end
  end
end
