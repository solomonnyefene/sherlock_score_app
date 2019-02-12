module FilterTree
  class GroupTraitFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Agroup_trait\z/ }
    validate :trait_exists
    validates :scope, inclusion: { in: %w(user), message: 'must be "user"' }

    def build_query
      @args << trait

      matching_users = %[
        SELECT user_id
        FROM user_groups
        WHERE group_id IN (
          SELECT group_id
          FROM group_traits_with_values
          WHERE trait_id = ?
            AND LOWER(last_value) #{comparison_sql}
        )
      ]

      if negate
        "SELECT id AS user_id FROM users WHERE id NOT IN (#{matching_users})"
      else
        matching_users
      end
    end

    def trait
      @trait ||= @db.id_for_group_trait(@trait_input)
    end
  end
end
