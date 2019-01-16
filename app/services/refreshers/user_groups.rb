module Refreshers
  class UserGroups
    MIN_IMPLICIT_GROUP_ID = 100_000_000

    INSERT_BATCH_SIZE = 1_000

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
      delete_implicit_groups
      refresh_implicit_groups

      delete_user_groups
      refresh_user_groups
    end

    private

    def delete_implicit_groups
      @db.query('DELETE FROM groups WHERE id >= ?', MIN_IMPLICIT_GROUP_ID)
    end

    def refresh_implicit_groups
      query_prefix = 'INSERT IGNORE INTO groups (id, tracking_id) VALUES '
      implicit_groups_with_ids.each_slice(INSERT_BATCH_SIZE) do |batch|
        insert = query_prefix + Array.new(batch.length) { '(?,?)' }.join(',')
        @db.query(insert, *batch.flatten)
      end
    end

    def implicit_groups
      @db.query(%[
        SELECT DISTINCT trait_values.value
        FROM user_trait_values
        INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
        LEFT JOIN groups ON groups.tracking_id = trait_values.value
        WHERE user_trait_values.trait_id = (SELECT id FROM user_traits WHERE name = ?)
          AND (groups.id IS NULL OR groups.id >= ?)
      ], @product.id_trait, MIN_IMPLICIT_GROUP_ID)
    end

    def implicit_groups_with_ids
      next_id = MIN_IMPLICIT_GROUP_ID
      implicit_groups.map do |row|
        id = next_id
        next_id += 1
        [id, row['value']]
      end
    end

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
