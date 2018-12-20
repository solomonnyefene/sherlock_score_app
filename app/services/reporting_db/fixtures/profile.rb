module ReportingDB
  module Fixtures
    class Profile
      attr_reader :id

      def initialize(factory, id, _ = nil)
        @factory = factory
        @id = @id
      end

      def weights(weights)
        rows = weights.each.map do |event, weight|
          {profile_id: @id, event_id: @factory.event(event).id, weight: weight.to_i}
        end
        @factory.insert(:event_weights, *rows)
        self
      end

      def parameters(parameters)
        rows = parameters.each.map do |duration, lambda|
          {profile_id: @id, duration: duration.to_i, lambda: lambda.to_f}
        end
        @factory.insert(:score_parameters, *rows)
        self
      end
    end
  end
end
