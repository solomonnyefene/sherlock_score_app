module Query
  class EventsOverTime < ::Query::Query
    protected

      def defaults
        {
          # Profile ID to use as a mask when selecting users/groups that did the event
          profile_id: nil,

          # Only include the following event(s). The value can be a single event ID or array of event IDs
          event_id: nil,

          # Only include the following user(s). The value can be a single user ID or array of user IDs
          user_id: nil,

          # Only include the following group(s). The value can be a single group ID or array of group IDs
          group_id: nil,

          # Only include this many days (max) worth of data, or nil to return all available data
          lookback: nil,

          # Whether to omit blacklisted users/groups
          respect_blacklist: true, # takes precedence over the following two flags
          respect_user_blacklist: true,
          respect_group_blacklist: true,

          # Fields to include in the output
          include: {
            event_id: true,
            days_ago: true,
            count: true,
            user_count: false,
            group_count: false
          }
        }
      end

      def select
        select = []
        select << "event_id" if include?(:event_id)
        select << "#{today} - days_since_epoch AS days_ago" if include?(:days_ago)
        select << "CAST(SUM(count) AS UNSIGNED) AS count" if include?(:count)
        select << "COUNT(DISTINCT user_id) AS user_count" if include?(:user_count)
        select << "COUNT(DISTINCT group_id) AS group_count" if include?(:group_count)
        select
      end

      def from
        "user_event_counts_by_day"
      end

      def joins
        joins = []

        joins << "INNER JOIN profile_users USING (user_id)" if @options[:profile_id]

        if options?(:group_id, :respect_blacklist, :respect_group_blacklist) || include?(:group_count)
          joins << "LEFT JOIN user_groups USING (user_id)"
        end

        joins
      end

      def where
        where = []

        if @options[:profile_id]
          @args << @options[:profile_id]
          where << "profile_id = ?"
        end

        where << "user_id #{is_in(@options[:user_id])}" if @options[:user_id]
        where << "group_id #{is_in(@options[:group_id])}" if @options[:group_id]
        where << "event_id #{is_in(@options[:event_id])}" if @options[:event_id]

        if @options[:respect_blacklist] && @options[:respect_user_blacklist]
          where << "user_id NOT IN (#{blacklisted_users})"
        end
        if @options[:respect_blacklist] && @options[:respect_group_blacklist]
          where << "(group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))"
        end

        if @options[:lookback]
          @args << @options[:lookback]
          where << "days_since_epoch >= #{today} - ?"
        end

        where << "days_since_epoch <= #{today}"

        where
      end

      def group
        %w[event_id days_since_epoch]
      end

      def order
        ["days_since_epoch DESC"]
      end
  end
end
