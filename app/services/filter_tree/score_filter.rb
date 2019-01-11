module FilterTree
  class ScoreFilter < FilterTree::Filter
    attr_reader :db, :type, :comparison_mode, :comparison_string, :min, :max, :score_id, :negate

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
    validates :profile_id, presence: true, numericality: { only_integer: true }
    validates :negate, inclusion: { in: [true, false], message: 'must be a Boolean' }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString].to_f / 100
      @min = attrs[:comparisonRangeMin].to_f / 100
      @max = attrs[:comparisonRangeMax].to_f / 100
      @score_id = attrs[:scoreId]
    end

    def to_h
      super.merge(
        scoreId: score_id,
        comparisonMode: comparison_mode,
        comparisonString: (comparison_string * 100).to_i.to_s,
        comparisonRangeMin: (min * 100).to_i,
        comparisonRangeMax: (max * 100).to_i,
      ).compact.with_indifferent_access
    end

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      # FIXME: test me!
      # FIXME: groups with active users aren't considered
      # FIXME: blacklisted users should be excluded from the subquery
      # FIXME: groups with a null score aren't considered
      %[
        SELECT group_id
        FROM (
          SELECT
            group_id,
            AVG(score_today) AS score_today
          FROM user_groups
          INNER JOIN (
            #{user_scores}
            HAVING score_today > 0
          ) AS user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores
        WHERE #{negate ? 'NOT' : ''} (#{where_sql})
      ]
    end

    def user_sql
      # FIXME: test me!
      # FIXME: users without a row in user_calculations aren't considered
      # FIXME: users with a raw_score of zero aren't considered
      %[
        SELECT user_id
        FROM (#{user_scores}) user_scores
        WHERE #{negate ? 'NOT' : ''} (#{where_sql})
      ]
    end

    private

    def user_scores
      %[
        SELECT
          user_id,
          score AS score_today
        FROM user_calculations
        WHERE profile_id = #{db.escape(profile_id)}
          AND raw_score > 0
      ]
    end

    def where_sql
      # FIXME: test me!
      comparison_score = db.escape(comparison_string)
      case comparison_mode
      when 'equals' then "score_today = #{comparison_score}"
      when 'greater_than' then "score_today > #{comparison_score}"
      when 'less_than' then "score_today < #{comparison_score}"
      when 'greater_than_or_equal_to' then "score_today >= #{comparison_score}"
      when 'less_than_or_equal_to' then "score_today <= #{comparison_score}"
      when 'in_range' then "score_today BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      else
        "score_today > 0"
      end
    end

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
