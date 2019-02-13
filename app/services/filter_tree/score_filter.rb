module FilterTree
  class ScoreFilter < FilterTree::ComparisonFilter
    validates :profile_id, presence: true, numericality: { only_integer: true }

    validates :comparison_string, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { greater_than_or_equal_to: 0 }, if: :ranged?

    def build_query
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      @args << profile_id
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT group_id, AVG(score) AS score
          FROM user_calculations
          INNER JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND raw_score > 0
            AND user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY 1
        ) group_scores ON groups.id = group_id
        WHERE (IFNULL(score, 0.0) * 100) #{comparison_sql || '>= 0'}
      ]
    end

    def user_sql
      @args << profile_id
      %[
        SELECT users.id AS user_id
        FROM users
        INNER JOIN profile_users ON users.id = user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        WHERE profile_id = ?
          AND (IFNULL(score, 0.0) * 100) #{comparison_sql || '>= 0'}
      ]
    end
  end
end
