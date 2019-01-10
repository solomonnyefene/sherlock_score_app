module FilterTree
  class PropertyFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Aproperty\z/ }
    validate :trait_exists

    def to_sql
      scope = user_segment? ? 'user' : 'group'

      %[
        SELECT #{scope}_id
        FROM #{scope}_traits_with_values
        WHERE trait_id = #{trait}
          AND #{comparison_sql}
      ]
    end
  end
end
