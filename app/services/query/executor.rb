module Query
  class Executor
    def initialize(connection, query)
      @connection = connection
      @query = query
    end

    def all
      results.to_a
    end

    def first
      results.first
    end

    def any?
      results.any?
    end

    def each_with_object(obj, &block)
      results.each_with_object(obj, &block)
    end

    def pluck(field)
      results.pluck(field)
    end

    def pluck_first(field)
      row = first
      row.nil? ? nil : row[field]
    end

    def map(&block)
      results.map(&block)
    end

    def csv(*columns)
      columns.map!(&:to_s)

      CSV.generate(headers: true) do |csv|
        csv << columns
        results.each do |row|
          csv << row.values_at(*columns)
        end
      end
    end

    private

    def results
      @connection.query(@query.sql, *@query.args)
    end
  end
end
