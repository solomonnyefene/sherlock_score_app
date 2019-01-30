module Query
  class UserSummary < ::Query::Query
    private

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

        # Fields to include in the output
        include: {
          count: true
        }
      }
    end

    def select
      select = []
      select << 'COUNT(*) AS count' if include?(:count)

      select
    end

    def from
      user_query = Users.new(
        profile_id: @options[:profile_id],
        segment_id: @options[:segment_id],
        group_id: @options[:group_id],
        active: @options[:active],
        include: {
          score: true
        }
      )

      @args.concat(user_query.args)
      "(#{user_query.sql}) user_list"
    end
  end
end
