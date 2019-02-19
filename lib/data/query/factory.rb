require 'csv'

module Query
  class Factory
    def initialize(connection, **defaults)
      @connection = connection
      @defaults = defaults
    end

    def users(**options)
      wrap(Users, options)
    end

    def user_summary(**options)
      wrap(UserSummary, options)
    end

    def groups(**options)
      wrap(Groups, options)
    end

    def group_summary(**options)
      wrap(GroupSummary, options)
    end

    def events(**options)
      wrap(Events, options)
    end

    def traits(**options)
      wrap(Traits, options)
    end

    def misc
      Misc.new(@connection, **@defaults)
    end

    private

    def wrap(klass, options)
      query = klass.new(@defaults.merge(options))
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
end
