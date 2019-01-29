module Query
  class Query
    # FIXME: move snippets once reporting DB layer is eliminated
    include ReportingDB::Snippets

    attr_reader :sql, :args

    def initialize(options = {})
      @options = defaults.merge(options)
      @timezone = options[:timezone]

      @args = []
      @sql = %(
        #{select_directive}
        #{from_directive}
        #{join_directives}
        #{where_directive}
        #{order_directive}
        #{limit_directive}
      )
    end

    private

    def defaults
      {}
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

    def include?(field)
      @options[:include].include?(field)
    end

    def include_any?(*fields)
      fields.any? { |field| include?(field) }
    end

    def select_directive
      fields = select
      raise 'at least one select field is required' if fields.empty?

      "SELECT #{fields.join(', ')}"
    end

    def from_directive
      "FROM #{from}"
    end

    def join_directives
      joins.join(' ')
    end

    def where_directive
      clauses = where
      "WHERE #{clauses.join(' AND ')}" unless clauses.empty?
    end

    def order_directive
      clauses = order
      "ORDER BY #{clauses.join(', ')}" unless clauses.empty?
    end

    def limit_directive
      return unless @options[:limit]

      @args << @options[:limit].to_i
      if @options[:offset]
        @args << @options[:offset].to_i
        'LIMIT ? OFFSET ?'
      else
        'LIMIT ?'
      end
    end
  end
end
