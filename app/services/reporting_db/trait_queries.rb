module ReportingDB
  module TraitQueries
    include Snippets

    def user_trait_values(trait_name, search)
      ::Query::Factory.new(self).user_traits(
        distinct: true,
        name: trait_name,
        matches: search,
        include: {
          value: true
        },
        limit: 10
      ).pluck('value')
    end

    def group_trait_values(trait_name, search)
      query(%[
        SELECT DISTINCT(last_value) AS value
        FROM group_traits_with_values
        WHERE trait_name = ?
          AND LOWER(last_value) LIKE CONCAT('%', ?, '%')
        LIMIT 10
      ], trait_name, search.downcase).pluck('value')
    end

    def traits_for_group(group_id)
      # FIXME: don't use camelCase
      query(%[
        SELECT
          trait_name as name,
          last_value as lastValue
        FROM group_traits_with_values
        WHERE group_id = ?
        ORDER BY 1
      ], group_id).to_a
    end

    def traits_for_user(user_id)
      ::Query::Factory.new(self).user_traits(
        distinct: true,
        user_id: user_id,
        include: {
          name: true,
          value: true
        }
      ).all
    end
  end
end
