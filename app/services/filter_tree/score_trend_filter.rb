module FilterTree
  class ScoreTrendFilter < FilterTree::Filter
    attr_reader :db, :type, :comparison_mode, :comparison_string, :min, :max, :score_id, :negate

    COMPARISON_MODES = %w(
      equals
      greater_than
      less_than
      greater_than_or_equal_to
      less_than_or_equal_to
      in_range
    ).freeze

    OPERATORS = {
      equals: '=',
      greater_than: '>',
      less_than: '<',
      greater_than_or_equal_to: '>=',
      less_than_or_equal_to: '<='
    }.freeze

    validates :type, format: { with: /\Ascore_trend\z/ }

    validates :comparison_mode, inclusion: { in: COMPARISON_MODES, message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}" }
    validates :comparison_string, presence: true, numericality: {
      only_float: true, greater_than_or_equal_to: 0
    }, unless: :ranged?
    validates :min, numericality: {
      only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: :max
    }, if: :ranged?
    validates :max, numericality: {
      only_integer: true, greater_than_or_equal_to: :min
    }, if: :ranged?
    validates :score_id, presence: true, numericality: { only_integer: true }
    validates :negate, inclusion: {
      in: [true, false], message: 'must be a Boolean'
    }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @comparison_mode = attrs[:comparisonMode]
      @comparison_string_input = attrs[:comparisonString]
      @comparison_string = attrs[:comparisonString]
      @min = attrs[:comparisonRangeMin]
      @max = attrs[:comparisonRangeMax]
      @score_id = attrs[:scoreId]
    end

    def to_h
      super.merge(
        scoreId: score_id,
        comparisonMode: comparison_mode,
        comparisonString: comparison_string,
        comparisonRangeMin: min,
        comparisonRangeMax: max,
      ).compact.with_indifferent_access
    end

    def build_query
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      @args << score.id
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT
            group_id,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN user_calculations USING (user_id)
          WHERE profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY 1
        ) group_score_changes ON groups.id = group_id
        WHERE IFNULL(score_change, 0.0) #{direction}
          AND ABS(IFNULL(score_change, 0.0)) #{where_sql}
      ]
    end

    def user_sql
      @args << score.id
      %[
        SELECT users.id AS user_id
        FROM users
        INNER JOIN profile_users ON users.id = user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        WHERE profile_id = ?
          AND IFNULL(score_change, 0.0) #{direction}
          AND ABS(IFNULL(score_change, 0.0)) #{where_sql}
      ]
    end

    private

    def direction
      "#{negate ? '<=' : '>='} 0"
    end

    def where_sql
      if comparison_mode && !(operator = OPERATORS[comparison_mode.to_sym]).nil?
        @args << comparison_string.to_f / 100
        "#{operator} ?"
      elsif comparison_mode == 'in_range'
        @args << min.to_f / 100
        @args << max.to_f / 100
        'BETWEEN ? AND ?'
      end
    end

    def score
      @score ||= Score.find_by(id: score_id)
    end

    def ranged?
      comparison_mode == 'in_range'
    end
  end
end
