module ReportingDB
  module Fixtures
    class UserTrait
      attr_reader :name, :id

      def initialize(factory, name, id = nil)
        @factory = factory
        @name = name
        @id = @factory.intern(:user_traits, :name, name, id)
      end
    end
  end
end
