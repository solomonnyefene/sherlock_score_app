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
      query = ::Query::Groups.new(
        profile_id: score_id,
        respect_group_blacklist: false,
        respect_user_blacklist: true,
        implicit_sort: false,
        timezone: timezone,
        include: { id: true }.merge(score_change.to_sym => true)
      )

      matching_subjects(:group, query)
    end

    def user_sql
      query = ::Query::Users.new(
        profile_id: score_id,
        respect_blacklist: false,
        implicit_sort: false,
        timezone: timezone,
        include: { id: true }.merge(score_change.to_sym => true)
      )

      matching_subjects(:user, query)
    end

    private

    def matching_subjects(scope, query)
      @args = query.args

      %(
        SELECT id AS #{scope}_id
        FROM (#{query.sql}) subjects
        WHERE IFNULL(#{score_change}, 0.0) #{negate ? '<=' : '>='} 0
          AND (ABS(IFNULL(#{score_change}, 0.0)) * 100) #{comparison_sql || '>= 0'}
      )
    end

    def score_change
      'score_change'
    end
  end
end
