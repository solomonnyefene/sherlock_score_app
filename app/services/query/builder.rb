# The builder is used by the query classes to generate SQL.
#
module Query
  module Builder
    def self.build(select:, distinct:, from:, joins: [], where: [], group: [], order: [], limit: nil, offset: nil, union: [])
      raise 'at least one select field is required' if select.empty?

      select_directive = "SELECT #{distinct ? 'DISTINCT' : ''} #{select.join(', ')}"
      from_directive = "FROM #{from}"
      join_directives = joins.join(' ')
      where_directive = "WHERE #{where.join(' AND ')}" unless where.empty?
      group_directive = "GROUP BY #{group.join(', ')}" unless group.empty?
      order_directive = "ORDER BY #{order.join(', ')}" unless order.empty?
      limit_directive = "LIMIT #{limit.to_i}" if limit
      offset_directive = "OFFSET #{offset.to_i}" if limit && offset
      union_directive = "UNION ALL (#{union.join(') UNION ALL (')})" unless union.empty?

      %(
        (
          #{select_directive}
          #{from_directive}
          #{join_directives}
          #{where_directive}
          #{group_directive}
          #{order_directive}
          #{limit_directive}
          #{offset_directive}
        )
          #{union_directive}
      )
    end
  end
end
