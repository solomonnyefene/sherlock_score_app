module FilterTree
  class CountFilter < FilterTree::ComparisonFilter
    attr_reader :score_id, :ambit

    validates :score_id, presence: true, numericality: { only_integer: true }
    validates :ambit, inclusion: { in: %w[total active active_user_percentage], message: 'must be one of "total", "Active User Percentage", "active"' }
    validates :scope, inclusion: { in: %w[account], message: 'must be "account"' }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      attrs[:comparisonString] = attrs[:ambit].end_with?("_percentage") ? (attrs[:comparisonString].to_f / 100) : attrs[:comparisonString]
      super(attrs)

      @score_id = attrs[:scoreId]
      @ambit = attrs[:ambit]
    end

    def to_h
      super.merge(
        scoreId: score_id,
        ambit: ambit,
      ).compact.with_indifferent_access
    end

    private

      def build_query
        includes = { id: true }
        field = :active_users
        if ambit == "total"
          field = :profile_users
        elsif ambit == "active_user_percentage"
          field = :active_user_percentage
          includes = { id: true, profile_users: true }
        else
        end
        query = ::Query::Groups.new(
          profile_id: score_id,
          respect_group_blacklist: false,
          respect_user_blacklist: true,
          timezone: timezone,
          implicit_sort: false,
          include: includes.merge(field => true)
        )

        @args = query.args

        %(
        SELECT id AS group_id
        FROM (#{query.sql}) group_list
        WHERE #{field} #{comparison_sql || '>= 0'}
      )
      end
  end
end
