module ReportingDB
  module Fixtures
    class GroupTrait
      attr_reader :name, :id

      def initialize(factory, name)
        @factory = factory
        @name = name
        @id = @factory.intern(:group_traits, :name, name)
      end
    end
  end
end
