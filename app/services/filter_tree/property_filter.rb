module FilterTree
  class PropertyFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Aproperty\z/ }
    validate :property_exists

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      %[
        SELECT DISTINCT group_id
        FROM group_traits_with_values
        WHERE trait_id = #{property}
          AND #{negate ? 'NOT' : ''} (#{comparison_sql})
      ].squish
    end

    def user_sql
      %[
        SELECT DISTINCT user_id
        FROM user_traits_with_values
        WHERE trait_id = #{property}
          AND #{negate ? 'NOT' : ''} (#{comparison_sql})
      ].squish
    end

    private

    def comparison_sql
      lowercase_value = "LOWER(last_value)"
      case comparison_mode
      when 'empty' then 'last_value IS NULL'
      when 'contains' then "#{lowercase_value} LIKE '%#{escaped_comparison_string}%'"
      when 'starts_with' then "#{lowercase_value} LIKE '#{escaped_comparison_string}%'"
      when 'begins_with' then "#{lowercase_value} LIKE '#{escaped_comparison_string}%'"
      when 'ends_with' then "#{lowercase_value} LIKE '%#{escaped_comparison_string}'"
      when 'equals' then "#{lowercase_value} = '#{escaped_comparison_string}'"
      when 'greater_than' then "#{lowercase_value} > #{escaped_comparison_string}"
      when 'less_than' then "#{lowercase_value} < #{escaped_comparison_string}"
      when 'greater_than_or_equal_to' then "#{lowercase_value} >= #{escaped_comparison_string}"
      when 'less_than_or_equal_to' then "#{lowercase_value} <= #{escaped_comparison_string}"
      when 'in_range' then "#{lowercase_value} BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      when 'in' then "#{lowercase_value} IN (#{db.escape(comparison_items)})"
      else
        'last_value IS NOT NULL'
      end
    end
  end
end
