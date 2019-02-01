module Query
  class Factory
    def initialize(connection)
      @connection = connection
    end

    def users(**options)
      wrap(Users.new(options))
    end

    def user_summary(**options)
      wrap(UserSummary.new(options))
    end

    def groups(**options)
      wrap(Groups.new(options))
    end

    def group_summary(**options)
      wrap(GroupSummary.new(options))
    end

    private

    def wrap(query)
      Wrapper.new(@connection, query)
    end

    class Wrapper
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
end
