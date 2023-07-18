# The executor is responsible for executing queries and handling results.
#
module Query
  class Executor
    def initialize(connection, query)
      @connection = connection
      @query = query
    end

    def all
      results.to_a
    end

    def first(num=1)
      results.first(num)
    end

    def any?
      results.any?
    end

    def each(&block)
      results.each(&block)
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

    private

    def results
      @connection.query(@query.sql, *@query.args)
    end
  end
end
