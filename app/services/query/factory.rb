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

    def users_over_time(**options)
      wrap(UsersOverTime, options)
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
      Executor.new(@connection, query)
    end
  end
end
