module ReportingDB
  module Fixtures
    class Factory
      attr_reader :db

      def initialize(db)
        @db = db
      end

      def user(user)
        entity(Fixtures::User, user)
      end

      def group(group)
        entity(Fixtures::Group, group)
      end

      def event(event)
        entity(Fixtures::Event, event)
      end

      def trait(scope, trait)
        scope.to_s == 'group' ? group_trait(trait) : user_trait(trait)
      end

      def user_trait(user_trait)
        entity(Fixtures::UserTrait, user_trait)
      end

      def group_trait(group_trait)
        entity(Fixtures::GroupTrait, group_trait)
      end

      def trait_value(trait_value)
        entity(Fixtures::TraitValue, trait_value)
      end

      def intern(table, field, value)
        @db.query(%[
          INSERT IGNORE INTO #{table} (id, #{field})
          SELECT IFNULL(MAX(id), 0) + 1, ? FROM #{table}
        ], value)

        @db.query("SELECT id FROM #{table} WHERE #{field} = ?", value).first['id']
      end

      def traits(scope, owner_id, traits)
        return if traits.empty?

        rows = traits.each.map do |key, value|
          trait_id = trait(scope, key).id
          value_id = trait_value(value).id

          "(#{owner_id}, #{trait_id}, #{value_id}, 0)"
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

      def entity(klass, entity)
        return entity if entity.is_a?(klass)

        klass.new(self, entity.to_s)
      end

      def repeat(str, count)
        Array.new(count, str).join(', ')
      end
    end
  end
end
