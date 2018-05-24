module FilterTree
  class ScoreFilter < FilterTree::Filter
    attr_reader :db, :type, :comparison_mode, :comparison_string, :min, :max, :score_id

    COMPARISON_MODES = %w(
      equals
      greater_than
      less_than
      greater_than_or_equal_to
      less_than_or_equal_to
      in_range
    ).freeze

    validates :type, format: { with: /\Ascore\z/ }

    validates :comparison_mode, inclusion: { in: COMPARISON_MODES, message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}" }
    validates :comparison_string, presence: true, numericality: { only_float: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { only_float: true, greater_than_or_equal_to: 0 }, if: :ranged?
    validates :max, numericality: { only_float: true, greater_than_or_equal_to: 0 }, if: :ranged?
    validate :range_is_valid, if: :ranged?
    validates :score_id, presence: true, numericality: { only_integer: true }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString].to_f / 100
      @min = attrs[:comparisonRangeMin].to_f / 100
      @max = attrs[:comparisonRangeMax].to_f / 100
      @score_id = attrs[:scoreId]
    end

    def to_sql
      meth = "#{scope}_sql"
      send(meth)
    end

    def account_sql
      %[
        SELECT group_id
        FROM current_group_scores_#{score.lookback_in_days}d
        WHERE #{where_sql}
      ].squish
    end

    def user_sql
      %[
        SELECT user_id
        FROM current_user_scores_#{score.lookback_in_days}d
        WHERE #{where_sql}
      ].squish
    end

    def where_sql
      comparison_score = db.escape(comparison_string)
      case comparison_mode
      when 'equals' then "score = #{comparison_score}"
      when 'greater_than' then "score > #{comparison_score}"
      when 'less_than' then "score < #{comparison_score}"
      when 'greater_than_or_equal_to' then "score >= #{comparison_score}"
      when 'less_than_or_equal_to' then "score <= #{comparison_score}"
      when 'in_range' then "score BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      else
        'score != 0' # Waste of space?
      end
    end

    private

    def score
      @score ||= Score.find(score_id)
    end

    def ranged?
      comparison_mode == 'in_range'
    end

    def range_is_valid
      if min.is_a?(Integer) && max.is_a?(Integer) && min >= max
        errors.add(:min, 'must be less than max')
      end
    end
  end
end
