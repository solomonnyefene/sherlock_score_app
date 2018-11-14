module ReportingDB
  module GroupAssociationQueries
    # TODO: Apply blacklist?
    def group_users(trait_scope:, display_trait:)
      if trait_scope === 'user'
        group_users_by_user_scoped_trait(display_trait)
      else
        []
      end
    end

    def group_users_by_user_scoped_trait(display_trait)
      escaped_trait = escape(display_trait)

      query(%[
        SELECT user_id, value AS group_id
        FROM user_trait_values
        INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
        WHERE user_trait_values.trait_id = (
          SELECT id
          FROM user_traits
          WHERE name = "#{escaped_trait}"
        )
      ].squish).to_a
    end
  end
end
