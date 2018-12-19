module ReportingDB
  module Fixtures
    class User
      attr_reader :tracking_id, :id

      def initialize(factory, tracking_id)
        @factory = factory
        @tracking_id = tracking_id
        @id = @factory.intern(:users, :tracking_id, tracking_id)
      end
    end
  end
end
