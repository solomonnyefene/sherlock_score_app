module ReportingDB
  module GroupAssociationQueries
    # TODO: Apply blacklist?
    def group_users(trait_scope:, display_trait:)
      escaped_scope = db.escape(trait_scope)
      escaped_trait = db.escape(display_trait)

      query(%[
        SELECT user_id, value AS group_id
        FROM #{escaped_scope}_trait_values
        INNER JOIN trait_values ON trait_values.id = #{escaped_scope}_trait_values.last_value_id
        WHERE #{escaped_scope}_trait_values.trait_id = (
          SELECT id
          FROM #{escaped_scope}_traits
          WHERE name = "#{escaped_trait}"
        )
      ].squish).to_a
    end
  end
end
