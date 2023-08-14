# A top level factory used to generate factories for each of the primary
# entity types in the system (users, groups, traits, events, etc.).
#
# An instance of this class is available in the unit tests as `fixtures`.
#
# For example, to create a user and set one of their traits, you could call:
#
#   fixtures.user('john@example.com', 1).traits(name: 'John')
#
# This would create user 1, with tracking ID `john@example.com`, and would
# set the `name` trait to "John".
#
module Fixtures
  class Factory
    attr_reader :connection, :timezone

    def initialize(connection, timezone)
      @connection = connection
      @timezone = ActiveSupport::TimeZone.new(timezone)
    end

    def user(user, id = nil)
      entity(Fixtures::User, user, id)
    end

    def group(group, id = nil)
      entity(Fixtures::Group, group, id)
    end

    def event(event, id = nil)
      entity(Fixtures::Event, event, id)
    end

    def trait(scope, trait, id = nil)
      scope.to_s == "group" ? group_trait(trait, id) : user_trait(trait, id)
    end

    def user_trait(user_trait, id = nil)
      entity(Fixtures::UserTrait, user_trait, id)
    end

    def group_trait(group_trait, id = nil)
      entity(Fixtures::GroupTrait, group_trait, id)
    end

    def trait_value(trait_value, id = nil)
      entity(Fixtures::TraitValue, trait_value, id = nil)
    end

    def profile(profile, id = nil)
      entity(Fixtures::Profile, profile, id)
    end

    def intern(table, field, value, id = nil)
      id = id.nil? ? Random.rand(100_000_000) : id

      @connection.query("INSERT IGNORE INTO `#{table}` (id, #{field}) VALUES (?, ?)", id, value)

      result = @connection.query("SELECT id FROM `#{table}` WHERE #{field} = ?", value).first

      raise "ID #{id} is taken for #{value}" if result.nil?

      result["id"]
    end

    def traits(scope, owner_id, traits)
      return if traits.empty?

      rows = traits.each.map do |key, value|
        trait_id = trait(scope, key).id
        value_id = trait_value(value).id

        "(#{owner_id}, #{trait_id}, #{value_id}, 0)"
      end

      @connection.query(%[
        INSERT INTO `#{scope}_trait_values` (#{scope}_id, trait_id, last_value_id, timestamp)
        VALUES #{rows.join(', ')}
        ON DUPLICATE KEY UPDATE last_value_id = VALUES(last_value_id)
      ])
    end

    def select(table, *fields)
      connection.query(%[
        SELECT #{fields.map(&:to_s).join(', ')}
        FROM `#{table.to_s}`
        ORDER BY #{(1..fields.length).to_a.join(', ')}
      ]).map(&:symbolize_keys)
    end

    def insert(table, *rows)
      return if rows.empty?

      fields = rows.first.keys
      placeholders = repeat("(#{repeat('?', fields.length)})", rows.length)
      args = rows.flat_map do |row|
        row.values_at(*fields).map do |value|
          value.is_a?(Symbol) ? value.to_s : value
        end
      end

      @connection.query(%[
        INSERT IGNORE INTO `#{table}` (#{fields.map(&:to_s).join(', ')})
        VALUES #{placeholders}
      ], *args)
    end

    private

      def entity(klass, entity, id)
        return entity if entity.is_a?(klass)

        klass.new(self, entity.to_s, id)
      end

      def repeat(str, count)
        Array.new(count, str).join(", ")
      end
  end
end
