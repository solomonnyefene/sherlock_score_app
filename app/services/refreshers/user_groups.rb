module Refreshers
  class UserGroups
    def self.refresh(product)
      return unless product

      ReportingDB::Connection.for_product(product) do |db|
        db.transaction { new(product, db).refresh }
      end
    end

    def initialize(product, db)
      @product = product
      @db = db
    end

    def refresh
      delete_user_groups
      refresh_user_groups
    end

    private

    def delete_user_groups
      @db.query("DELETE FROM user_groups")
    end

    def refresh_user_groups
      @db.query(%[
        INSERT IGNORE INTO user_groups (user_id, group_id)
        SELECT user_id, groups.id AS group_id
        FROM user_trait_values
        INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
        INNER JOIN groups ON groups.tracking_id = trait_values.value
        WHERE user_trait_values.trait_id = (
          SELECT id
          FROM user_traits
          WHERE name = ?
        )
      ], @product.id_trait)
    end
  end
end
