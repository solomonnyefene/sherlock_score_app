module ReportingDB
  module TraitQueries
    include Snippets

    def trait_values(scope, trait_name, search)
      if scope === 'group'
        group_trait_values(trait_name, search)
      else
        user_trait_values(trait_name, search)
      end
    end


    def user_trait_values(trait_name, search)
      query(%[
        SELECT DISTINCT(last_value) AS value
        FROM user_traits_with_values
        WHERE trait_name = ?
          AND LOWER(last_value) LIKE CONCAT('%', ?, '%')
        LIMIT 10
      ], trait_name, search.downcase).to_a.map{|trait| trait['value']}
    end

    def group_trait_values(trait_name, search)
      query(%[
        SELECT DISTINCT(last_value) AS value
        FROM group_traits_with_values
        WHERE trait_name = ?
          AND LOWER(last_value) LIKE CONCAT('%', ?, '%')
        LIMIT 10
      ], trait_name, search.downcase).to_a.map{|trait| trait['value']}
    end
  end
end
