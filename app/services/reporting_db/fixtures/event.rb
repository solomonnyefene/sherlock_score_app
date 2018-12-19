module ReportingDB
  module Fixtures
    class Event
      attr_reader :name, :id

      def initialize(factory, name)
        @factory = factory
        @name = name
        @id = @factory.intern(:events, :name, name)
      end
    end
  end
end
