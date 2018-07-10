module FilterTree
  class PropertyFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Aproperty\z/ }
    validate :property_exists

    def to_sql
      meth = "#{scope}_sql"
      send(meth)
    end

    def account_sql
      %[
        SELECT group_id
        FROM group_traits_resolved_values
        WHERE trait_id = #{db.escape(property)}
        #{comparison_sql}
      ].squish
    end

    def user_sql
      %[
        SELECT user_id
        FROM user_traits_resolved_values
        WHERE trait_id = #{db.escape(property)}
        #{comparison_sql}
      ].squish
    end

    private

    def comparison_sql
      like = negate ? 'NOT LIKE' : 'LIKE'
      equals = negate ? '!=' : '='

      case comparison_mode
      when 'any_value' then "AND last_value #{negate ? 'IS NULL' : 'IS NOT NULL'}"
      when 'empty' then "AND last_value #{negate ? 'IS NOT NULL' : 'IS NULL'}"
      when 'contains' then "AND last_value #{like} '%#{db.escape(comparison_string)}%'"
      when 'starts_with' then "AND last_value #{like} '#{db.escape(comparison_string)}%'"
      when 'begins_with' then "AND last_value #{like} '#{db.escape(comparison_string)}%'"
      when 'ends_with' then "AND last_value #{like} '%#{db.escape(comparison_string)}'"
      when 'equals' then "AND last_value #{negate ? '!=' : '='} '#{db.escape(comparison_string)}'"
      when 'greater_than' then "AND last_value #{negate ? '<' : '>'} #{db.escape(comparison_string)}"
      when 'less_than' then "AND last_value #{negate ? '>' : '<'} #{db.escape(comparison_string)}"
      when 'greater_than_or_equal_to' then "AND last_value #{negate ? '<=' : '>='} #{db.escape(comparison_string)}"
      when 'less_than_or_equal_to' then "AND last_value #{negate ? '>=' : '<='} #{db.escape(comparison_string)}"
      when 'in_range' then "AND last_value #{negate ? '<=' : '>='} #{db.escape(min)} AND last_value #{negate ? '>=' : '<='} #{db.escape(max)}"
      when 'in' then "AND last_value #{negate ? 'NOT IN' : 'IN'} (#{db.escape(comparison_items)})"
      else
        'AND last_value IS NOT NULL'
      end
    end
  end
end
