module FilterTree
  class FrequencyFilter < FilterTree::ComparisonFilter
    OCCURRENCES = %w(at_least at_most exactly).freeze

    OPERATORS = {
      at_least: '>=',
      at_most: '<=',
      exactly: '='
    }.freeze

    attr_reader :event, :frequency_occurrence, :frequency_value

    validates :frequency_occurrence, inclusion: {
      in: OCCURRENCES,
      message: "must be one of #{OCCURRENCES.map(&:inspect).join(', ')}"
    }, allow_nil: true
    validates :frequency_value, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
    validates :scope, inclusion: { in: %w(user), message: 'must be "user"' }
    
    
    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)
      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString]
      @score_id = attrs[:scoreId]
      @timezone = attrs[:timezone]
      @frequency_occurrence = attrs[:frequencyOccurrence]
      @frequency_value = attrs[:frequencyValue]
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
        WHERE (activation_rate * 100) #{comparison_sql || '> 0'}
      )
    end

    def user_sql
      query = ::Query::Users.new(**query_params)
      @args = query.args
      %(
        SELECT id AS user_id
        FROM (#{query.sql} ) user_list
        WHERE frequency_raw #{comparison_sql || '> 0'}
      )
    end

    private

    def query_params
      {
        adoption_lookback: score.lookback,
        order_by: :id,
        profile_id: score.id,
        profile_only: true,
        lookback: score.lookback,
        timezone: @timezone,
        activation_rate: false,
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
