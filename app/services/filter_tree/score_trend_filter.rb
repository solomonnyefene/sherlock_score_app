module FilterTree
  class ScoreTrendFilter < FilterTree::ComparisonFilter
    attr_reader :score_id

    validates :score_id, presence: true, numericality: { only_integer: true }

    validates :comparison_string, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { greater_than_or_equal_to: 0 }, if: :ranged?

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]
    end

    def to_h
      super.merge(scoreId: score_id).compact.with_indifferent_access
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
          AND (ABS(IFNULL(score_change, 0.0)) * 100) #{comparison_sql || '>= 0'}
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
          AND (ABS(IFNULL(score_change, 0.0)) * 100) #{comparison_sql || '>= 0'}
      ]
    end

    private

    def direction
      "#{negate ? '<=' : '>='} 0"
    end

    def score
      @score ||= Score.find_by(id: score_id)
    end
  end
end
