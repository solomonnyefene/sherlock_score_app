module ReportingDB
  module TraitQueries
    include Snippets

    def trait_values(scope, trait_name, search)
      if scope == 'group'
        group_trait_values(trait_name, search)
      else
        user_trait_values(trait_name, search)
      end
    end

    def user_trait_values(trait_name, search)
      # FIXME: test me!
      query(%[
        SELECT DISTINCT(last_value) AS value
        FROM user_traits_with_values
        WHERE trait_name = ?
          AND LOWER(last_value) LIKE CONCAT('%', ?, '%')
        LIMIT 10
      ], trait_name, search.downcase).pluck('value')
    end

    def group_trait_values(trait_name, search)
      # FIXME: test me!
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

    def trait_for_all_groups(trait_name)
      # FIXME: should blacklisted groups be excluded?
      query(%[
        SELECT
          group_id,
          last_value as value
        FROM group_traits_with_values
        WHERE trait_name = ?
        ORDER BY 1
      ], trait_name).to_a
    end

    def traits_for_user(user_id)
      query(%[
        SELECT
          trait_name name,
          last_value value
        FROM user_traits_with_values
        WHERE user_id = ?
      ], user_id).to_a
    end
  end
end
