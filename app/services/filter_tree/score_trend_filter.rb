module FilterTree
  class ScoreTrendFilter < FilterTree::ComparisonFilter
    attr_reader :score_id, :compare_to

    validates :score_id, presence: true, numericality: { only_integer: true }

    validates :comparison_string, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { greater_than_or_equal_to: 0 }, if: :ranged?

    validates :compare_to, inclusion: { in: [1, 7, 30], message: "must be one of 1, 7, 30" }, allow_nil: true

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]

      @compare_to = attrs[:compareTo]
    end

    def to_h
      super.merge(
        scoreId: score_id,
        compareTo: compare_to
      ).compact.with_indifferent_access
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
        return "score_change" if compare_to.nil?

        "score_change_#{compare_to}d"
      end
  end
end
