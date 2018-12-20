module ReportingDB
  module Fixtures
    class Event
      attr_reader :name, :id

      def initialize(factory, name, id = nil)
        @factory = factory
        @name = name
        @id = @factory.intern(:events, :name, name, id)
      end
    end
  end
end
