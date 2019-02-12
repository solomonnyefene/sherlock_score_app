module FilterTree
  class PropertyFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Aproperty\z/ }
    validates :trait, presence: true

    def build_query
      scope = user_segment? ? 'user' : 'group'

      @args << trait
      matches = %[
        SELECT #{scope}_id
        FROM #{scope}_traits_with_values
        WHERE trait_name = ?
          AND LOWER(last_value) #{comparison_sql}
      ]

      if negate
        "SELECT id AS #{scope}_id FROM #{scope}s WHERE id NOT IN (#{matches})"
      else
        matches
      end
    end
  end
end
