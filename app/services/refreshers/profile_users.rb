# This refresher is responsible for maintaining scoring profile memberships.
#
# Each scoring profile has an optional filter attached to it. The refresher finds users/groups
# that match the filter and inserts them into the `profile_users` table. If no filter is attached,
# all users/groups are inserted.
#
module Refreshers
  class ProfileUsers
    def initialize(score, connection)
      @score = score
      @connection = connection
      @filter_tree = score.filter_tree
    end

    def refresh
      raise RuntimeError, "Score has invalid filter: #{@filter_tree.errors.full_messages.join(', ')}" if @filter_tree && !@filter_tree.valid?

      delete_profile_users
      if @filter_tree
        refresh_filtered_users
      else
        refresh_all_users
      end
    end

    private

      def delete_profile_users
        @connection.query("DELETE FROM profile_users WHERE profile_id = ?", @score.id)
      end

      def refresh_all_users
        @connection.query(%[
        INSERT IGNORE INTO  profile_users (user_id, profile_id)
        SELECT id as user_id, #{@score.id} FROM users
      ])
      end

      def refresh_filtered_users
        @connection.query(%[
        INSERT IGNORE INTO profile_users (user_id, profile_id)
        SELECT user_id, #{@score.id} FROM (#{@filter_tree.sql}) subjects
      ], *@filter_tree.args)
      end
  end
end
