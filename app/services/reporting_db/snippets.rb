module ReportingDB
  module Snippets
    BLACKLISTED_USERS = 'SELECT user_id FROM user_blacklist'.freeze

    BLACKLISTED_GROUP_USERS = %[
      SELECT user_id FROM user_groups INNER JOIN group_blacklist USING (group_id)
    ].squish.freeze

    BLACKLISTED_GROUPS = 'SELECT group_id FROM group_blacklist'.freeze

    CREATED_AT_TRAIT = 'created_at'.freeze

    def tenure_expr(trait_value)
      # If the trait value is an integer string with 9 or 10 digits, assume it's a unix timestamp
      # in seconds. This covers the range ~1973-2286. Millisecond unix timestamps are not currently supported.
      #
      # Otherwise, assume it's an ISO8601 timestamp like "2018-09-10T22:35:11Z".
      # The ISO8601 timestamp must have a timezone component of /Z|[+-]\d{2}:\d{2}/ (e.g. "Z", "-09:00" or "+10:00")
      # The ISO8601 timestamp is allowed to have a milli/micro/nanosecond component (e.g. 2018-09-10T22:35:11.123456Z)
      # but it's currently ignored by the parser.
      #
      # If the trait value takes on any other unsupported value, for example NULL, "invalid", or 1536617739123,
      # the expression will be NULL.
      #
      # Once we've parsed the date string, convert it to a unix timestamp in milliseconds which is what the
      # app expects
      %[
        CAST(
          UNIX_TIMESTAMP(
            IF(#{trait_value} RLIKE '^[0-9]{9,10}$',
              FROM_UNIXTIME(#{trait_value}),
              CONVERT_TZ(
                STR_TO_DATE(REPLACE(LEFT(#{trait_value}, 19), ' ', 'T'),
                '%Y-%m-%dT%H:%i:%S'),
                RIGHT(REPLACE(#{trait_value}, 'Z', '+00:00'), 6),
                @@global.time_zone))
          ) * 1000
        AS UNSIGNED)
      ].squish
    end

    def last_active_expr
      %[
        DATE(
          CONVERT_TZ(
            FROM_UNIXTIME(MAX(days_since_epoch) * 86400),
            @@global.time_zone,
            '+00:00'
          )
        )
      ].squish
    end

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
