module FilterTree
  class TraitFilter < FilterTree::ComparisonFilter
    attr_reader :trait

    validates :trait, presence: true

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
      scope = user_segment? ? :user : :group

      query =
        ::Query::Traits.new(
          scope: scope,
          name: trait,
          include: { value: true }.merge("#{scope}_id".to_sym => true),
        )

      @args = query.args

      matches =
        "
        SELECT #{scope}_id
        FROM (#{query.sql}) trait_list
        WHERE #{coerce("value")} #{comparison_sql || "IS NOT NULL"}
      "

      if negate
        "SELECT id AS #{scope}_id FROM `#{scope}s` WHERE id NOT IN (#{matches})"
      else
        matches
      end
    end
  end
end
