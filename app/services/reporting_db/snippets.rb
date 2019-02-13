module ReportingDB
  module Snippets
    BLACKLISTED_USERS = 'SELECT user_id FROM user_blacklist'.freeze

    BLACKLISTED_GROUP_USERS = %[
      SELECT user_id FROM user_groups INNER JOIN group_blacklist USING (group_id)
    ].freeze

    BLACKLISTED_GROUPS = 'SELECT group_id FROM group_blacklist'.freeze

    def today
      raise 'a timezone is required' unless @timezone

      # This value represents the number of days since epoch (1970-01-01), in the user's timezone. When
      # used in a query with user_event_{counts,score}_by_day.days_since_epoch, it can be used to select
      # counts/scores today (and "days_since_epoch = #{today} - 1" would select yesterday's, etc)
      #
      # To calculate the number of days since epoch:
      # 1. take the current timestamp in the user's timezone, e.g. 2018-11-09T07:00:00+10:00
      # 2. strip the timezone *without* shifting the timestamp => 2018-11-09T07:00:00Z
      # 3. calculate number of days since epoch (1970/1/1) by dividing by the # of seconds in one day,
      #    and use integer (floor) division to ignore the time component => 17844
      @today ||= begin
        tz = ActiveSupport::TimeZone.new(@timezone)
        Time.utc(*tz.now.to_a).to_i / 86_400
      end
    end
  end
end
