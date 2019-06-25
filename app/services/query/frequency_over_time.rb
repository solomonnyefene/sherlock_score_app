module Query
  class FrequencyOverTime < ::Query::Query
    private

    def defaults
      {
        group_id: nil,
        lookback: 7,
        profile_id: nil,
        user_id: nil
      }
    end

    def select
      [
        'days_ago',
        'IFNULL(COUNT(DISTINCT events_by_user.user_id), 0) count',
        'GROUP_CONCAT(DISTINCT email.value) emails'
      ]
    end

    def from
      days_in_period
    end

    def joins
      conditions = []
      conditions <<
        "LEFT JOIN #{events_by_user} ON #{today} - days_since_epoch - days_ago = 0"
      conditions << 'LEFT JOIN users ON users.id = user_id'
      conditions << trait_join(:user, :email, as: :email)
      conditions
    end

    def group
      ['days_ago']
    end

    def order
      ['days_ago']
    end

    def days_in_period
      days = Array.new(lookback + 1) do |day|
        %(SELECT #{day} days_ago)
      end

      %[(#{days.join(' UNION ALL ')}) days]
    end

    def events_by_user
      @args << profile_id
      @args << lookback
      @args << group_id if group_id?
      @args << user_id if user_id?
      %[(
        SELECT
          days_since_epoch,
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
          #{'AND user_id = ?' if user_id?}
      ) events_by_user]
    end

    def group_id
      @options[:group_id]
    end

    def group_id?
      !user_id? && group_id.present?
    end

    def lookback
      @options[:lookback] - 1
    end

    def profile_id
      @options[:profile_id]
    end

    def user_id
      @options[:user_id]
    end

    def user_id?
      user_id.present?
    end
  end
end
