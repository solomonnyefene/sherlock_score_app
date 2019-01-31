module Query
  class UserSummary < ::Query::Query
    protected

    def defaults
      {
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

        # Optional field to group by
        group_by: nil,

        # Fields to include in the output
        include: {
          count: true,
          new_today: false,
          active_users: false,
          active_users_yesterday: false,
          avg_score: false,
          avg_score_yesterday: false,
          avg_unique_events: false,
          avg_overall_adoption_rate: false,
          avg_adoption_rate: false
        }
      }
    end

    def check
      super

      group_by = @options[:group_by]
      raise 'invalid field to group by' if group_by && group_by.to_s != 'group_id'
    end

    def select
      select = []

      select << @options[:group_by] if @options[:group_by]

      select << 'COUNT(*) AS count' if include?(:count)

      select << count_where('new_today', as: 'new_today') if include?(:new_today)

      select << count_where('active', as: 'active_users') if include?(:active_users)
      select << count_where('score_yesterday > 0', as: 'active_users_yesterday') if include?(:active_users_yesterday)

      select << avg('score', where: 'score > 0', as: 'avg_score') if include?(:avg_score)
      select << avg('score_yesterday', where: 'score_yesterday > 0', as: 'avg_score_yesterday') if include?(:avg_score_yesterday)

      select << avg('overall_scored_events', where: 'active', as: 'avg_unique_events') if include?(:avg_unique_events)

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

      select
    end

    def from
      user_query = Users.new(
        profile_id: @options[:profile_id],
        active: @options[:active],
        segment_id: @options[:segment_id],
        group_id: @options[:group_id],
        adoption_lookback: @options[:adoption_lookback],
        timezone: @options[:timezone],
        implicit_sort: false,
        include: {
          id: true,
          group_id: @options[:group_by].to_s == 'group_id',
          active: include?(:active_users, :avg_unique_events, :avg_adoption_rate, :avg_overall_adoption_rate),
          score: include?(:avg_score),
          score_yesterday: include?(:active_users_yesterday, :avg_score_yesterday),
          new_today: include?(:new_today),
          overall_scored_events: include?(:avg_unique_events, :avg_overall_adoption_rate),
          recently_scored_events: include?(:avg_adoption_rate),
          scoring_profile_events: include?(:avg_adoption_rate, :avg_overall_adoption_rate)
        }
      )

      @args.concat(user_query.args)
      "(#{user_query.sql}) user_list"
    end

    private

    def count_where(where, as:)
      "IFNULL(CAST(SUM(IF(#{where}, 1, 0)) AS UNSIGNED), 0) AS #{as}"
    end

    def avg(value, where: nil, as:)
      value = "IF(#{where}, #{value}, NULL)" if where
      "IFNULL(AVG(#{value}), 0.0) AS #{as}"
    end
  end
end
