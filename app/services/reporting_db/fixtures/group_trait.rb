module ReportingDB
  module Fixtures
    class GroupTrait
      attr_reader :name, :id

      def initialize(factory, name, id = nil)
        @factory = factory
        @name = name
        @id = @factory.intern(:group_traits, :name, name, id)
      end
    end
  end
end
