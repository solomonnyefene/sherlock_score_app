module FilterTree
  class ScoreTrendFilter < FilterTree::Filter
    include ReportingDB::Blacklist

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
      @negate = attrs[:negate]
    end

    def to_sql
      meth = "#{scope}_sql"
      send(meth)
    end

    def account_sql
      %[
        SELECT group_id
        FROM (
          SELECT
            group_id,
            AVG(IF(score_today > 0, score_today, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN (
            SELECT
              user_id,
              1 - EXP(SUM(IF(days_ago < #{score.lookback}, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = #{score.lookback}
                         AND profile_id = #{db.escape(profile_id)}))
                AS score_today,
              1 - EXP(SUM(IF(days_ago BETWEEN 1 AND #{score.lookback}, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = #{score.lookback}
                         AND profile_id = #{db.escape(profile_id)}))
                AS score_yesterday
            FROM user_event_profile_scores
            WHERE days_ago <= #{score.lookback} AND profile_id = #{db.escape(profile_id)}
            GROUP BY user_id
          ) AS user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS_ONLY})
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
          FROM (
            SELECT
              user_id,
              1 - EXP(SUM(IF(days_ago < #{score.lookback}, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = #{score.lookback}
                         AND profile_id = #{db.escape(profile_id)}))
                AS score_today,
              1 - EXP(SUM(IF(days_ago BETWEEN 1 AND #{score.lookback}, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = #{score.lookback}
                         AND profile_id = #{db.escape(profile_id)}))
                AS score_yesterday
            FROM user_event_profile_scores
            WHERE days_ago <= #{score.lookback} AND profile_id = #{db.escape(profile_id)}
            GROUP BY user_id
          ) user_scores
        ) user_scores_2
        WHERE #{direction} AND #{where_sql}
      ].squish
    end

    private

    def direction
      "score_change #{negate ? '<=' : '>='} 0"
    end

    def where_sql
      comparison_score = db.escape(comparison_string)

      case comparison_mode
      when 'equals' then "ABS(score_change) = #{comparison_score}"
      when 'greater_than' then "ABS(score_change) > #{comparison_score}"
      when 'less_than' then "ABS(score_change) < #{comparison_score}"
      when 'greater_than_or_equal_to' then "ABS(score_change) >= #{comparison_score}"
      when 'less_than_or_equal_to' then "ABS(score_change) <= #{comparison_score}"
      when 'in_range' then "ABS(score_change) BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      else
        'ABS(score_change) != 0' # Waste of space?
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
