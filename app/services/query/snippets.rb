# Query snippets used in multiple places.
#
module Query
  module Snippets
    def blacklisted_users
      'SELECT user_id FROM user_blacklist'
    end

    def blacklisted_groups
      'SELECT group_id FROM group_blacklist'
    end

    def blacklisted_group_users
      'SELECT user_id FROM user_groups INNER JOIN group_blacklist USING (group_id)'
    end

    def tenure(trait_value)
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
            IF(#{trait_value} RLIKE '^[0-9]{9,10}$', FROM_UNIXTIME(#{trait_value}),
              CONVERT_TZ(
                CONCAT(REPLACE(STR_TO_DATE(
                IF(INSTR( #{trait_value}, '.') > 0 , 
				        LEFT(#{trait_value}, LOCATE('.', #{trait_value}) - 1), 
                REPLACE(LEFT(#{trait_value}, 19), ' ', 'T')),
                '%Y-%m-%dT%H:%i:%S'),' ', 'T'), '+00:00'),
                IF(INSTR( #{trait_value}, '.') > 0 ,  '+00:00'  , RIGHT(REPLACE(#{trait_value}, 'Z', '+00:00'), 6)),
                @@global.time_zone))
          ) * 1000
        AS UNSIGNED)
      ]
    end

    def today
      raise 'a timezone is required' unless timezone

      tz = if timezone.is_a?(String)
             ActiveSupport::TimeZone.new(timezone)
           else
             timezone
           end

      # the number of days since epoch (1970-01-01) in the specified timezone
      @today ||= Time.utc(*tz.now.to_a).to_i / 86_400
    end
  end
end
