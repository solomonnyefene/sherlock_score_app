module FilterTree
  class SignedUpAtFilter < FilterTree::Filter
    attr_reader :db, :type

    CREATED_AT_TRAIT = 'created_at'.freeze

    validates :type, format: { with: /\Asigned_up_at\z/ }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)
    end

    def to_sql
      meth = "#{scope}_sql"
      send(meth)
    end

    def account_sql
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN group_trait_values gtv
           ON gtv.group_id = groups.id
          AND gtv.trait_id = (SELECT id FROM traits WHERE name = '#{CREATED_AT_TRAIT}' AND scope = 'group')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        LEFT JOIN (
           SELECT group_id, MIN(#{tenure_expr('tv.value')}) AS min_created_at
           FROM user_groups
           INNER JOIN user_trait_values utv
              ON utv.user_id = user_groups.user_id
             AND utv.trait_id = (SELECT id FROM traits WHERE name = '#{CREATED_AT_TRAIT}' AND scope = 'user')
           INNER JOIN trait_values tv ON tv.id = last_value_id
           GROUP BY group_id
        ) min_created_at ON min_created_at.group_id = groups.id
        WHERE #{where_sql('IFNULL(tv.value, min_created_at)')}
      ].squish
    end

    def user_sql
      %[
        SELECT users.id AS user_id
        FROM users
        INNER JOIN user_trait_values utv
           ON utv.user_id = users.id
          AND utv.trait_id = (SELECT id FROM traits WHERE name = '#{CREATED_AT_TRAIT}' AND scope = 'user')
        INNER JOIN trait_values tv ON tv.id = last_value_id
        WHERE #{where_sql('tv.value')}
      ].squish
    end

    private

    def where_sql(trait_value)
      return '1=1' if date_range.nil?

      date_range.to_timestamp_sql(tenure_expr(trait_value))
    end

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
      # Once we've parsed the date string, convert it to a unix timestamp in milliseconds so it can be
      # matched by the `date_range` component.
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

    def score
      @score ||= Score.find(score_id)
    end
  end
end
