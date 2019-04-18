module Query
  class UsersOverTime < ::Query::Query
    protected

    def defaults
      {
        # Profile ID to use when fetching calculations over time
        profile_id: nil,

        # Only include the following user(s). The value can be a single user ID or array of user IDs
        user_id: nil,

        # Fields to include in the output
        include: {
          id: true,
          days_since_epoch: true,
          raw_score: false,
          score: false,
          active: false
        }
      }
    end

    def check
      super

      raise 'a profile ID is required' unless @options[:profile_id]
    end

    def select
      select = []
      select << 'user_calculations_over_time.user_id AS id' if include?(:user_id)
      select << 'user_calculations_over_time.days_since_epoch' if include?(:days_since_epoch)
      select << 'user_calculations_over_time.raw_score' if include?(:raw_score)
      select << 'user_calculations_over_time.score' if include?(:score)
      select << 'user_calculations_over_time.active' if include?(:active)
      select
    end

    def from
      'user_calculations_over_time'
    end

    def joins
      joins = []

      joins
    end

    def where
      where = []

      @args << @options[:profile_id]
      where << 'user_calculations_over_time.profile_id = ?'

      where << "user_calculations_over_time.user_id #{is_in(@options[:user_id])}" if @options[:user_id]

      where
    end

    def order
      order = []

      if include?(:id)
        order << 'user_calculations_over_time.user_id'
      end

      if include?(:days_since_epoch)
        order << 'user_calculations_over_time.days_since_epoch'
      end

      order
    end
  end
end
