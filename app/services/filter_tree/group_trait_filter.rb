module FilterTree
  class GroupTraitFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Agroup_trait\z/ }
    validate :property_exists
    validates :scope, inclusion: { in: %w(user), message: 'must be "user"' }

    def to_sql
      %[
        SELECT DISTINCT user_id
        FROM user_groups
        WHERE group_id IN (
          SELECT group_id
          FROM group_traits_with_values
          WHERE trait_id = #{property}
            AND #{comparison_sql}
        )
      ]
    end

    def property
      @property ||= @db.id_for_group_trait(@property_input)
    end
  end
end
