module ReportingDB
  module Snippets
    BLACKLISTED_USERS_ONLY = 'SELECT user_id FROM user_blacklist'.freeze

    BLACKLISTED_USERS_FROM_GROUPS = %[
      SELECT user_id FROM user_groups INNER JOIN group_blacklist USING (group_id)
    ].squish.freeze

    BLACKLISTED_USERS = "#{BLACKLISTED_USERS_ONLY} UNION ALL #{BLACKLISTED_USERS_FROM_GROUPS}".freeze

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
                STR_TO_DATE(LEFT(#{trait_value}, 19),
                '%Y-%m-%dT%H:%i:%S'),
                RIGHT(REPLACE(#{trait_value}, 'Z', '+00:00'), 6),
                @@global.time_zone))
          ) * 1000
        AS UNSIGNED)
      ].squish
    end
  end
end
