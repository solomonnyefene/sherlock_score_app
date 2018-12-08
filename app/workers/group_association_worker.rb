class GroupAssociationWorker
  include Sidekiq::Worker

  MIN_IMPLICIT_GROUP_ID = 100_000_000

  INSERT_BATCH_SIZE = 1_000

  TABLE_NAME = 'user_groups'.freeze
  DEFAULT_LEVEL = :info

  def perform(product_id)
    @product = Product.find(product_id)

    with_reporting_db do |db|
      logfmt(msg: "Populating #{TABLE_NAME} table")

      txn_successful = db.transaction do |txn|
        implicit_groups = txn.query(%[
          SELECT DISTINCT trait_values.value
          FROM user_trait_values
          INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
          LEFT JOIN groups ON groups.tracking_id = trait_values.value
          WHERE user_trait_values.trait_id = (SELECT id FROM user_traits WHERE name = ?)
            AND (groups.id IS NULL OR groups.id >= ?)
        ].squish, @product.id_trait, MIN_IMPLICIT_GROUP_ID)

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

        txn.query(%[
          CREATE TABLE IF NOT EXISTS #{TABLE_NAME}_tmp (
            user_id INT NOT NULL,
            group_id INT NOT NULL,
            PRIMARY KEY (user_id, group_id),
            INDEX (group_id, user_id)
          ) ENGINE=MyISAM
        ].squish)

        logfmt(msg: "Created #{TABLE_NAME}_tmp table")

        txn.query(%[
          INSERT IGNORE INTO #{TABLE_NAME}_tmp (user_id, group_id)
          SELECT user_id, groups.id AS group_id
          FROM user_trait_values
          INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
          INNER JOIN groups ON groups.tracking_id = trait_values.value
          WHERE user_trait_values.trait_id = (
            SELECT id
            FROM user_traits
            WHERE name = ?
          )
        ].squish, @product.id_trait)

        logfmt(msg: "Inserted new records into #{TABLE_NAME}_tmp table")

        txn.query(%[
          RENAME TABLE
            #{TABLE_NAME} TO #{TABLE_NAME}_old,
            #{TABLE_NAME}_tmp TO #{TABLE_NAME}
        ].squish)

        logfmt(msg: "Renamed #{TABLE_NAME} tables")

        txn.query("DROP TABLE #{TABLE_NAME}_old")

        logfmt(msg: "Dropped temp #{TABLE_NAME} tables")
      end

      if txn_successful
        logfmt(msg: "Created #{TABLE_NAME} table")
      else
        logfmt(msg: "Rolled back #{TABLE_NAME} table creation")
      end
    end
  end

  private

  def query_params
    {
      trait_scope: @product.display_trait_scope,
      display_trait: @product.display_trait
    }
  rescue
    {}
  end

  def default_log_params
    query_params.merge(product_id: @product.id, worker: self.class.name)
  end

  def logfmt(level: DEFAULT_LEVEL, **pairs)
    messages = default_log_params.merge(pairs).map do |key, value|
      "#{key}=#{value.inspect}"
    end

    logger.send(level, messages.join(' '))
  end

  def with_reporting_db(&_block)
    db = ReportingDB::Connection.new(@product.reporting_database, @product.timezone)

    yield db

    db.close
  rescue Mysql2::Error => e
    logfmt(level: :error, msg: e.message)
  ensure
    db&.close
  end

  def to_insert_value(result)
    "(#{result['user_id']},#{result['group_id']})"
  end
end
