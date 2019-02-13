module FilterTree
  class ScoreFilter < FilterTree::ComparisonFilter
    validates :profile_id, presence: true, numericality: { only_integer: true }

    validates :comparison_string, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { greater_than_or_equal_to: 0 }, if: :ranged?

    def build_query
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      query = ::Query::Groups.new(
        profile_id: profile_id,
        respect_group_blacklist: false,
        respect_user_blacklist: true,
        implicit_sort: false,
        include: { id: true, score: true }
      )

      @args = query.args

      %(
        SELECT id AS group_id
        FROM (#{query.sql}) group_list
        WHERE (IFNULL(score, 0.0) * 100) #{comparison_sql || '>= 0'}
      )
    end

    def user_sql
      query = ::Query::Users.new(
        profile_id: profile_id,
        profile_only: true,
        respect_blacklist: false,
        implicit_sort: false,
        include: { id: true, score: true }
      )

      @args = query.args

      %(
        SELECT id AS user_id
        FROM (#{query.sql}) user_list
        WHERE (IFNULL(score, 0.0) * 100) #{comparison_sql || '>= 0'}
      )
    end
  end
end
