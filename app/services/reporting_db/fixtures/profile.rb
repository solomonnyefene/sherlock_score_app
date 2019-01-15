module ReportingDB
  module Fixtures
    class Profile
      attr_reader :id

      def initialize(factory, id, _ = nil)
        @factory = factory
        @id = id.to_i
      end

      def weights(weights)
        rows = weights.each.map do |event, weight|
          {profile_id: @id, event_id: @factory.event(event).id, weight: weight.to_i}
        end
        @factory.insert(:event_weights, *rows)
        self
      end

      def users(*users)
        rows = users.each.map { |user| {profile_id: @id, user_id: @factory.user(user).id} }
        @factory.insert(:profile_users, *rows)
        self
      end
    end
  end
end
