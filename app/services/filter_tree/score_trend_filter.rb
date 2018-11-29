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

    validates :type, format: { with: /\Ascore_trend\z/ }

    validates :comparison_mode, inclusion: { in: COMPARISON_MODES, message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}" }
    validates :comparison_string, presence: true, numericality: {
      only_float: true, greater_than_or_equal_to: 0
    }, unless: :ranged?
    validates :min, numericality: {
      only_integer: true, greater_than_or_equal_to: 0, less_than: :max
    }, if: :ranged?
    validates :max, numericality: {
      only_integer: true, greater_than_or_equal_to: 0, greater_than: :min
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

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      %[
        SELECT group_id
        FROM (
          SELECT
            group_id,
            AVG(IF(score_today > 0, score_today, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN (#{user_scores}) AS user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores
        WHERE #{direction} AND #{where_sql}
      ].squish
    end

    def user_sql
      %[
        SELECT user_id
        FROM (
          SELECT
            user_id,
            score_today - score_yesterday AS score_change
          FROM (#{user_scores}) user_scores
        ) user_scores_2
        WHERE #{direction} AND #{where_sql}
      ].squish
    end

    private

    def user_scores
      %[
        SELECT
          user_id,
          1 - EXP(SUM(IF(days_since_epoch >= #{today} - #{score.lookback}, score, 0))
                  * (SELECT -lambda FROM score_parameters
                     WHERE duration = #{score.lookback}
                     AND profile_id = #{db.escape(score.id)}))
            AS score_today,
          1 - EXP(SUM(IF(days_since_epoch < #{today} - 1, score, 0))
                  * (SELECT -lambda FROM score_parameters
                     WHERE duration = #{score.lookback}
                     AND profile_id = #{db.escape(score.id)}))
            AS score_yesterday
        FROM user_event_scores_by_day
        WHERE days_since_epoch >= #{today} - #{score.lookback} - 1
          AND days_since_epoch < #{today}
          AND profile_id = #{db.escape(score.id)}
        GROUP BY user_id
      ].squish
    end

    def direction
      "score_change #{negate ? '<=' : '>='} 0"
    end

    def where_sql
      comparison_score = db.escape(comparison_string.to_f / 100)

      case comparison_mode
      when 'equals' then "ABS(score_change) = #{comparison_score}"
      when 'greater_than' then "ABS(score_change) > #{comparison_score}"
      when 'less_than' then "ABS(score_change) < #{comparison_score}"
      when 'greater_than_or_equal_to' then "ABS(score_change) >= #{comparison_score}"
      when 'less_than_or_equal_to' then "ABS(score_change) <= #{comparison_score}"
      when 'in_range'
        floor = db.escape(min.to_f / 100)
        ceiling = db.escape(max.to_f / 100)
        "ABS(score_change) BETWEEN #{floor} AND #{ceiling}"
      else
        'ABS(score_change) != 0' # Waste of space?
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
