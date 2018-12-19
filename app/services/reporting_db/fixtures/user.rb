module ReportingDB
  module Fixtures
    class User
      attr_reader :tracking_id, :id

      def initialize(factory, tracking_id)
        @factory = factory
        @tracking_id = tracking_id
        @id = @factory.intern(:users, :tracking_id, tracking_id)
      end

      def traits(traits)
        @factory.traits(:user, @id, traits)
        self
      end

      def blacklist
        @factory.insert(:user_blacklist, {user_id: id})
        self
      end

      def profiles(*profiles)
        rows = profiles.map do |profile_id|
          {user_id: @id, profile_id: profile_id}
        end

        @factory.insert(:profile_users, *rows)
      end

      def groups(*groups)
        rows = groups.map do |group|
          group_id = if group.is_a?(Fixtures::Group)
                       group.id
                     else
                       @factory.intern(:groups, :tracking_id, group)
                     end
          {user_id: @id, group_id: group_id}
        end

        @factory.insert(:user_groups, *rows)
      end
    end
  end
end
