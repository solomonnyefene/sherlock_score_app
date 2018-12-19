module ReportingDB
  module Fixtures
    class Group
      attr_reader :tracking_id, :id

      def initialize(factory, tracking_id)
        @factory = factory
        @tracking_id = tracking_id
        @id = @factory.intern(:groups, :tracking_id, tracking_id)
      end
    end
  end
end
