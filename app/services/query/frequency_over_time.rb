module Query
  class FrequencyOverTime < ::Query::Query
    private

    def defaults
      {
        group_id: nil,
        lookback: 7,
        profile_id: nil
      }
    end

    def select
      [
        "#{today} - days_since_epoch AS days_ago",
        "COUNT(DISTINCT events_by_user.user_id) count",
        "GROUP_CONCAT(DISTINCT email.value) emails"
      ]
    end

    def from
      events_by_user
    end

    def joins
      conditions = []
      conditions << "LEFT JOIN users ON users.id = user_id"
      conditions << trait_join(:user, :email, as: :email)
      conditions
    end

    def events_by_user
      @args << profile_id
      @args << lookback
      @args << group_id if group_id?
      %[(
        SELECT
          days_since_epoch,
          event_id,
          user_id,
          group_id
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{blacklisted_users})
          AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
          AND days_since_epoch >= #{today} - ?
          #{'AND group_id = ?' if group_id?}
      ) events_by_user]
    end

    def group
      ['days_ago']
    end

    def group_id
      @options[:group_id]
    end

    def group_id?
      group_id.present?
    end

    def lookback
      @options[:lookback] - 1
    end

    def profile_id
      @options[:profile_id]
    end
  end
end
