module ReportingDB
  module Fixtures
    class Factory
      attr_reader :db

      def initialize(db)
        @db = db
      end

      def user(tracking_id)
        User.new(self, tracking_id)
      end

      def group(tracking_id)
        Group.new(self, tracking_id)
      end

      def intern(table, field, value)
        @db.query(%[
          INSERT IGNORE INTO #{table} (id, #{field})
          SELECT IFNULL(MAX(id), 0) + 1, ? FROM #{table}
        ], value)

        @db.query("SELECT id FROM #{table} WHERE #{field} = ?", value).first['id']
      end
    end
  end
end
