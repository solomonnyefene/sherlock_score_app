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

    def user_traits(**options)
      wrap(UserTraits, options)
    end

    def group_traits(**options)
      wrap(GroupTraits, options)
    end

    def traits(scope:, **options)
      scope = scope.to_sym
      if scope == :group || scope == :account
        group_traits(**options)
      elsif scope == :user
        user_traits(**options)
      else
        raise 'invalid scope'
      end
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
