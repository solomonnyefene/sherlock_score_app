module ReportingDB
  module Fixtures
    class UserTrait
      attr_reader :name, :id

      def initialize(factory, name)
        @factory = factory
        @name = name
        @id = @factory.intern(:user_traits, :name, name)
      end
    end
  end
end
