module FilterTree
  class GroupTraitFilter < FilterTree::ParticleFilter
    validates :type, format: { with: /\Agroup_trait\z/ }
    validate :property_exists

    def to_sql
      %[
        SELECT DISTINCT user_id
        FROM user_groups
        WHERE group_id IN (
          SELECT group_id
          FROM group_traits_with_values
          WHERE trait_id = #{db.escape(property)}
            AND #{negate ? 'NOT' : ''} (#{comparison_sql})
        )
      ].squish
    end

    def property
      @property ||= @db.id_for_group_trait(@property_input)
    end

    private

    def comparison_sql
      case comparison_mode
      when 'empty' then 'last_value IS NULL'
      when 'contains' then "last_value LIKE '%#{db.escape(comparison_string)}%'"
      when 'starts_with' then "last_value LIKE '#{db.escape(comparison_string)}%'"
      when 'begins_with' then "last_value LIKE '#{db.escape(comparison_string)}%'"
      when 'ends_with' then "last_value LIKE '%#{db.escape(comparison_string)}'"
      when 'equals' then "last_value = '#{db.escape(comparison_string)}'"
      when 'greater_than' then "last_value > #{db.escape(comparison_string)}"
      when 'less_than' then "last_value < #{db.escape(comparison_string)}"
      when 'greater_than_or_equal_to' then "last_value >= #{db.escape(comparison_string)}"
      when 'less_than_or_equal_to' then "last_value <= #{db.escape(comparison_string)}"
      when 'in_range' then "last_value BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      when 'in' then "last_value IN (#{db.escape(comparison_items)})"
      else
        'last_value IS NOT NULL'
      end
    end
  end
end
