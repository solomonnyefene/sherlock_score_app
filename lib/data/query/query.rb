module Query
  class Query
    attr_reader :sql, :args

    def initialize(options = {})
      @options = defaults.merge(options)

      check

      @args = []
      @sql = Builder.build(
        select: select,
        distinct: @options[:distinct],
        from: from,
        joins: joins,
        where: where,
        group: group,
        order: order,
        limit: limit,
        offset: offset
      )
    end

    protected

    def defaults
      {}
    end

    def check
      # noop
    end

    def select
      raise NotImplementedError
    end

    def from
      raise NotImplementedError
    end

    def joins
      []
    end

    def where
      []
    end

    def order
      []
    end

    def group
      @options[:group_by]
    end

    def limit
      @options[:limit]
    end

    def offset
      @options[:offset]
    end

    def include?(*fields)
      fields.any? { |field| includes.key?(field) }
    end

    def options?(*options)
      options.any? { |option| @options[option] }
    end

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
            IF(#{trait_value} RLIKE '^[0-9]{9,10}$',
              FROM_UNIXTIME(#{trait_value}),
              CONVERT_TZ(
                STR_TO_DATE(REPLACE(LEFT(#{trait_value}, 19), ' ', 'T'),
                '%Y-%m-%dT%H:%i:%S'),
                RIGHT(REPLACE(#{trait_value}, 'Z', '+00:00'), 6),
                @@global.time_zone))
          ) * 1000
        AS UNSIGNED)
      ]
    end

    def today
      # the number of days since epoch (1970-01-01) in the specified timezone
      @today ||= Time.utc(*timezone.now.to_a).to_i / 86_400
    end

    def timezone
      raise 'a timezone is required' unless @options[:timezone]

      @timezone ||= ActiveSupport::TimeZone.new(@options[:timezone])
    end

    def is_in(values)
      if values.is_a?(Array)
        @args.concat(values)
        "IN (#{Array.new(values.length) { '?' }.join(',')})"
      else
        @args << values
        '= ?'
      end
    end

    def count_where(where, as:)
      "CAST(IFNULL(SUM(IF(#{where}, 1, 0)), 0) AS UNSIGNED) AS #{as}"
    end

    def avg(value, where: nil, as:)
      value = "IF(#{where}, #{value}, NULL)" if where
      "IFNULL(AVG(#{value}), 0.0) AS #{as}"
    end

    private

    def includes
      @includes ||= @options[:include].select { |_, include| include }
    end
  end
end
