module FilterTree
  class GroupTraitFilter < FilterTree::ComparisonFilter
    attr_reader :trait

    validates :trait, presence: true
    # validates :scope, inclusion: { in: %w(user), message: 'must be "user"' }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      # FIXME: trait is known as "property" for legacy reasons
      @trait = attrs[:trait] || attrs[:property]
    end

    def to_h
      # FIXME: trait is known as "property" for legacy reasons
      super.merge(property: @trait).compact.with_indifferent_access
    end

    def build_query
      query = ::Query::Traits.new(
        scope: :group,
        name: trait,
        include: { group_id: true, value: true }
      )

      @args = query.args

      matching_users = %(
        SELECT user_id
        FROM user_groups
        WHERE group_id IN (
          SELECT group_id
          FROM (#{query.sql}) trait_list
          WHERE #{coerce('value')} #{comparison_sql || 'IS NOT NULL'}
        )
      )

      if negate
        "SELECT id AS user_id FROM users WHERE id NOT IN (#{matching_users})"
      else
        matching_users
      end
    end
  end
end
