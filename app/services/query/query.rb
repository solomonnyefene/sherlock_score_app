# The base class for query classes, which calls the builder to generate SQL
# and provides reasonable defaults and generic helpers.
#
module Query
  class Query
    include Snippets

    attr_reader :sql, :args, :timezone

    def initialize(options = {})
      @options = defaults.merge(options)
      @timezone = @options[:timezone]

      check

      @args = []
      @sql = Builder.build(
        select: select,
        distinct: @options[:distinct],
        from: from,
        joins: joins,
        where: where,
        group: group,
        order: order,
        limit: limit,
        offset: offset,
        union: union
      )
    end

    protected

      def defaults
        {}
      end

      def check
        # noop
      end

      def select
        raise NotImplementedError
      end

      def from
        raise NotImplementedError
      end

      def joins
        []
      end

      def where
        []
      end

      def order
        []
      end

      def group
        Array.wrap(@options[:group_by])
      end

      def limit
        @options[:limit]
      end

      def offset
        @options[:offset]
      end

      def union
        []
      end

      def include?(*fields)
        fields.any? { |field| includes.key?(field) }
      end

      def options?(*options)
        options.any? { |option| @options[option] }
      end

      def is_in(values)
        if values.is_a?(Array)
          @args.concat(values)
          "IN (#{Array.new(values.length) { '?' }.join(',')})"
        else
          @args << values
          "= ?"
        end
      end

      def count_where(where, as:)
        "CAST(IFNULL(SUM(IF(#{where}, 1, 0)), 0) AS UNSIGNED) AS #{as}"
      end

      def avg(value, where: nil, as:)
        value = if where
          "IF(#{where}, #{value}, NULL)"
                else
                  value
        end
        "IFNULL(AVG(#{value}), 0.0) AS #{as}"
      end

      def trait_join(scope, trait_name, as:)
        %(
        LEFT JOIN #{scope}_trait_values #{as}_values
          ON #{as}_values.trait_id = (SELECT id FROM #{scope}_traits WHERE name = '#{trait_name}')
          AND #{as}_values.#{scope}_id = #{scope}s.id
        LEFT JOIN trait_values #{as} ON #{as}.id = #{as}_values.last_value_id
      )
      end

      def trait_join_by_id(scope, trait_id, as:)
        @args << trait_id.to_i
        %(
        LEFT JOIN #{scope}_trait_values #{as}_values
          ON #{as}_values.trait_id = ?
          AND #{as}_values.#{scope}_id = #{scope}s.id
        LEFT JOIN trait_values #{as} ON #{as}.id = #{as}_values.last_value_id
      )
      end

      def calculations_over_time_join(scope, lookback, as:)
        @args << @options[:profile_id]
        @args << lookback
        %(
        LEFT JOIN #{scope}_calculations_over_time #{as}
          ON #{as}.profile_id = ?
         AND #{as}.#{scope}_id = #{scope}s.id
         AND #{as}.days_since_epoch = #{today} - ?
      )
      end

    private

      def includes
        @includes ||= @options[:include].select { |_, include| include }
      end
  end
end
