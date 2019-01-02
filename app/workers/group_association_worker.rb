class GroupAssociationWorker
  include Sidekiq::Worker

  MIN_IMPLICIT_GROUP_ID = 100_000_000

  INSERT_BATCH_SIZE = 1_000

  TABLE_NAME = 'user_groups'.freeze
  DEFAULT_LEVEL = :info

  def perform(product_id, options = {})
    @product = Product.find(product_id)

    ReportingDB::Connection.for_product(@product) do |db|
      db.transaction do |txn|
        implicit_groups = txn.query(%[
          SELECT DISTINCT trait_values.value
          FROM user_trait_values
          INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
          LEFT JOIN groups ON groups.tracking_id = trait_values.value
          WHERE user_trait_values.trait_id = (SELECT id FROM user_traits WHERE name = ?)
            AND (groups.id IS NULL OR groups.id >= ?)
        ], @product.id_trait, MIN_IMPLICIT_GROUP_ID)

        next_implicit_id = MIN_IMPLICIT_GROUP_ID
        implicit_groups_with_ids = implicit_groups.map do |row|
          implicit_id = next_implicit_id
          next_implicit_id += 1
          [
            implicit_id,
            row['value']
          ]
        end

        txn.query('DELETE FROM groups WHERE id >= ?', MIN_IMPLICIT_GROUP_ID)

        insert_query_prefix = 'INSERT IGNORE INTO groups (id, tracking_id) VALUES '
        implicit_groups_with_ids.each_slice(INSERT_BATCH_SIZE) do |slice|
          insert_query = insert_query_prefix + Array.new(slice.length) { '(?,?)' }.join(',')
          txn.query(insert_query, *slice.flatten)
        end

        txn.query("DELETE FROM #{TABLE_NAME}")

        txn.query(%[
          INSERT IGNORE INTO #{TABLE_NAME} (user_id, group_id)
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

    if options['refresh']
      @product.scores.pluck(:id).each do |score_id|
        RefreshWorker.perform_async(score_id)
      end
    end
  end
end
