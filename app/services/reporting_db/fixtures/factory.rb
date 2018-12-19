module ReportingDB
  module Fixtures
    class Factory
      def initialize(db)
        @db = db
      end

      def user(user)
        return user if user.is_a?(Fixtures::User)

        Fixtures::User.new(self, user)
      end

      def group(group)
        return group if group.is_a?(Fixtures::Group)

        Fixtures::Group.new(self, group)
      end

      def event(event)
        return event if event.is_a?(Fixtures::Event)

        Fixtures::Event.new(self, event)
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

        @db.query(%[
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
