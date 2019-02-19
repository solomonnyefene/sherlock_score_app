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
        offset: offset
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
      @options[:group_by]
    end

    def limit
      @options[:limit]
    end

    def offset
      @options[:offset]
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
        '= ?'
      end
    end

    def count_where(where, as:)
      "CAST(IFNULL(SUM(IF(#{where}, 1, 0)), 0) AS UNSIGNED) AS #{as}"
    end

    def avg(value, where: nil, as:)
      value = "IF(#{where}, #{value}, NULL)" if where
      "IFNULL(AVG(#{value}), 0.0) AS #{as}"
    end

    def trait_join(scope, trait_name, as:)
      @args << trait_name
      "LEFT JOIN #{scope}_traits_with_values #{as} ON #{scope}s.id = #{as}.#{scope}_id AND #{as}.trait_name = ?"
    end

    private

    def includes
      @includes ||= @options[:include].select { |_, include| include }
    end
  end
end
