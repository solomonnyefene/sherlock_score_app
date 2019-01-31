module Query
  class Query
    # FIXME: move snippets once reporting DB layer is eliminated
    include ReportingDB::Snippets

    attr_reader :sql, :args

    def initialize(options = {})
      @options = defaults.merge(options)
      @timezone = options[:timezone]

      check

      @args = []
      @sql = Builder.build(
        select: select,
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

    private

    def includes
      @includes ||= @options[:include].select { |_, include| include }
    end
  end
end
