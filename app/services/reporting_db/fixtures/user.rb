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
        @factory.blacklist(:user, @id)
        self
      end

      def profiles(*profile_ids)
        return if profile_ids.empty?

        rows = profile_ids.map { |profile_id| "(#{@id}, #{profile_id})" }.join(', ')

        @factory.db.query("INSERT IGNORE INTO profile_users (user_id, profile_id) VALUES #{rows}")
      end
    end
  end
end
