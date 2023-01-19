# A dumping ground for queries that either haven't been ported from the
# legacy layer, or that don't belong anywhere else
module Query
  class Privacy
    include Snippets

    attr_reader :connection, :timezone

    USER_DELETE_TABLES = %w[
      user_trait_values
      user_event_counts_all_time
      user_event_counts_by_day
      user_event_counts_by_week
      user_event_counts_by_month
      user_event_counts_by_year
      profile_users
      user_groups
      user_blacklist
      segment_current_users
      user_calculations
      user_calculations_over_time
    ].freeze

    def initialize(connection, timezone:, **_)
      @connection = connection
      @timezone = timezone
    end

    def delete_user(user_id)
      USER_DELETE_TABLES.each do |table|
        connection.query("DELETE FROM #{table} WHERE user_id = ?", user_id)
      end
      connection.query("DELETE FROM users WHERE id = ?", user_id)
    end

    def create_user_deletion(user_id)
      connection.query(%[
        INSERT IGNORE INTO user_deletions(user_id, tracking_id, created_at)
        SELECT id AS user_id, tracking_id, ?
        FROM users WHERE id = ?
      ], Time.zone.now.to_i, user_id)
    end

    def user_deletions
      connection.query("SELECT * FROM user_deletions").to_a
    end
  end
end
