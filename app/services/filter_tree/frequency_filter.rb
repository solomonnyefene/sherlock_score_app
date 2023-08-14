module FilterTree
  class FrequencyFilter < FilterTree::ComparisonFilter
    OCCURRENCES = %w(at_least at_most exactly).freeze

    OPERATORS = {
      at_least: ">=",
      at_most: "<=",
      exactly: "="
    }.freeze

    attr_reader :event, :frequency_occurrence, :frequency_value

    validates :frequency_occurrence, inclusion: {
      in: OCCURRENCES,
      message: "must be one of #{OCCURRENCES.map(&:inspect).join(', ')}"
    }, allow_nil: true
    validates :frequency_value, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
    validates :scope, inclusion: { in: %w(user account), message: 'must be "user" or "account"' }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)
      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString]
      @score_id = attrs[:scoreId]
      @timezone = attrs[:timezone]
      @frequency_occurrence = attrs[:frequencyOccurrence]
      @frequency_value = attrs[:frequencyValue]
      @enable_profiling = attrs[:enableProfiling]
    end

    def to_h
      super.merge(
        event: event,
        frequencyOccurrence: frequency_occurrence,
        frequencyValue: frequency_value
      ).compact.with_indifferent_access
    end

    def build_query
      @scope == "user" ? user_sql : account_sql
    end

    private

      def account_sql
        query = ::Query::Groups.new(**query_params)

        @args = query.args

        %(
        SELECT id AS group_id
        FROM (#{query.sql}) group_list
        WHERE group_list.frequency_raw #{comparison_sql || '> 0'}
      )
      end

      def user_sql
        # @args << today - score.lookback
        # @args << today
        # %(
        #   SELECT id AS user_id
        #   FROM (        (          SELECT users.id, IFNULL(days_active, 0) AS frequency_raw
        #       FROM users LEFT JOIN (        SELECT COUNT(DISTINCT 19051 - days_since_epoch) AS days_active, user_id
        #           FROM user_event_counts_by_day
        #           WHERE days_since_epoch BETWEEN ? AND ?
        #           GROUP BY user_id      ) user_frequency ON user_frequency.user_id = users.id
        #       ORDER BY id DESC                            )                 ) user_list
        #   WHERE frequency_raw #{comparison_sql || '> 0'}

        #   )

        query = ::Query::Users.new(
          query_params
        )

        @args = query.args

        %(
        SELECT id AS user_id
        FROM (#{query.sql}) user_list
        WHERE user_list.frequency_raw #{comparison_sql || '> 0'}
      )
      end

    private

      def query_params
        {
          adoption_lookback: score.lookback,
          order_by: :id,
          profile_id: score.id,
          lookback: score.lookback,
          timezone: @timezone,
          activation_rate: false,
          respect_blacklist: false,
          respect_group_blacklist: false,
          no_profiling: !@enable_profiling,
          include: {
            id: true,
            frequency_raw: true
          }
        }
      end

      def score
        @score ||= Score.find_by(id: @score_id)
      end
  end
end
