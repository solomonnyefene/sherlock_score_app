module ReportingDB
  module Fixtures
    class Factory
      attr_reader :db

      def initialize(db)
        @db = db
      end

      def user(tracking_id)
        Fixtures::User.new(self, tracking_id)
      end

      def group(tracking_id)
        Fixtures::Group.new(self, tracking_id)
      end

      def intern(table, field, value)
        @db.query(%[
          INSERT IGNORE INTO #{table} (id, #{field})
          SELECT IFNULL(MAX(id), 0) + 1, ? FROM #{table}
        ], value)

        @db.query("SELECT id FROM #{table} WHERE #{field} = ?", value).first['id']
      end

      def traits(scope, id, traits)
        return if traits.empty?

        rows = traits.each.map do |key, value|
          trait_id = intern("#{scope}_traits", :name, key.to_s)
          value_id = intern(:trait_values, :value, value)

          "(#{id}, #{trait_id}, #{value_id}, 0)"
        end

        @db.query(%[
          INSERT INTO #{scope}_trait_values (#{scope}_id, trait_id, last_value_id, timestamp)
          VALUES #{rows.join(', ')}
          ON DUPLICATE KEY UPDATE last_value_id = VALUES(last_value_id)
        ])
      end

      def insert(table, *rows)
        return if rows.empty?

        fields = rows.first.keys
        placeholders = repeat("(#{repeat('?', fields.length)})", rows.length)
        args = rows.flat_map { |row| row.values_at(*fields) }

        db.query(%[
          INSERT IGNORE INTO #{table} (#{fields.map(&:to_s).join(', ')})
          VALUES #{placeholders}
        ], *args)
      end

      private

      def repeat(str, count)
        Array.new(count, str).join(', ')
      end
    end
  end
end
