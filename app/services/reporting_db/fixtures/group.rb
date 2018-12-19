module ReportingDB
  module Fixtures
    class Group
      attr_reader :tracking_id, :id

      def initialize(factory, tracking_id)
        @factory = factory
        @tracking_id = tracking_id
        @id = @factory.intern(:groups, :tracking_id, tracking_id)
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
        rows = users.map do |user|
          user_id = if user.is_a?(Fixtures::User)
                      user.id
                    else
                      @factory.intern(:users, :tracking_id, user)
                    end
          {group_id: @id, user_id: user_id}
        end

        @factory.insert(:user_groups, *rows)
      end
    end
  end
end
