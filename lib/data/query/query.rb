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
      @sql = build_query
    end

    private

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

    def include?(field)
      @options[:include][field]
    end

    def include_any?(*fields)
      fields.any? { |field| include?(field) }
    end

    def build_query
      query = %(
        #{select_directive}
        #{from_directive}
        #{join_directives}
        #{where_directive}
        #{order_directive}
        #{limit_directive}
      )

      # FIXME: this is here for legacy reasons
      replacements = @options[:replacements]
      if replacements.is_a?(Hash)
        fields = @options[:include].map do |field, include|
          next unless include

          replacements.key?(field) ? replacements[field] : field
        end

        query = "SELECT #{fields.join(', ')} FROM (#{query}) q"
      end

      query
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
