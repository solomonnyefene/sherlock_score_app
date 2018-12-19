module ReportingDB
  module Fixtures
    class Factory
      def initialize(db)
        @db = db
      end

      def user(user)
        return user if user.is_a?(Fixtures::User)

        Fixtures::User.new(self, user.to_s)
      end

      def group(group)
        return group if group.is_a?(Fixtures::Group)

        Fixtures::Group.new(self, group.to_s)
      end

      def event(event)
        return event if event.is_a?(Fixtures::Event)

        Fixtures::Event.new(self, event.to_s)
      end

      def trait(scope, trait)
        scope.to_s == 'group' ? group_trait(trait) : user_trait(trait)
      end

      def user_trait(user_trait)
        return user_trait if user_trait.is_a?(Fixtures::UserTrait)

        Fixtures::UserTrait.new(self, user_trait.to_s)
      end

      def group_trait(group_trait)
        return group_trait if group_trait.is_a?(Fixtures::GroupTrait)

        Fixtures::GroupTrait.new(self, group_trait.to_s)
      end

      def trait_value(trait_value)
        return trait_value if trait_value.is_a?(Fixtures::TraitValue)

        Fixtures::TraitValue.new(self, trait_value.to_s)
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

      def repeat(str, count)
        Array.new(count, str).join(', ')
      end
    end
  end
end
