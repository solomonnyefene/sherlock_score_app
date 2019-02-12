module FilterTree
  class GroupTraitFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Agroup_trait\z/ }
    validates :scope, inclusion: { in: %w(user), message: 'must be "user"' }
    validates :trait, presence: true

    def build_query
      @args << trait

      matching_users = %[
        SELECT user_id
        FROM user_groups
        WHERE group_id IN (
          SELECT group_id
          FROM group_traits_with_values
          WHERE trait_name = ?
            AND LOWER(last_value) #{comparison_sql}
        )
      ]

      if negate
        "SELECT id AS user_id FROM users WHERE id NOT IN (#{matching_users})"
      else
        matching_users
      end
    end
  end
end
