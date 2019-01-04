module ReportingDB
  module Fixtures
    class Group
      attr_reader :tracking_id, :id

      def initialize(factory, tracking_id, id = nil)
        @factory = factory
        @tracking_id = tracking_id
        @id = @factory.intern(:groups, :tracking_id, tracking_id, id)
      end

      def traits(traits)
        @factory.traits(:group, @id, traits)
        self
      end

      def blacklist
        @factory.insert(:group_blacklist, {group_id: id})
        self
      end

      def users(*users)
        rows = users.map { |user| {group_id: @id, user_id: @factory.user(user).id} }
        @factory.insert(:user_groups, *rows)
        self
      end

      def segment(profile, segment_id)
        @factory.insert(:segment_current_groups, {group_id: @id, segment_id: segment_id, profile_id: @factory.profile(profile).id})
        self
      end

      def previous_segment(profile, segment_id)
        @factory.insert(:segment_previous_groups, {group_id: @id, segment_id: segment_id, profile_id: @factory.profile(profile).id})
        self
      end
    end
  end
end
