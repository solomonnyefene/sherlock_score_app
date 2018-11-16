class GroupAssociationWorker
  include Sidekiq::Worker

  TABLE_NAME = 'user_groups'.freeze
  DEFAULT_LEVEL = :info

  def perform(product_id)
    @product = Product.find(product_id)

    with_reporting_db do |db|
      if !db.has_group_traits?
        escaped_trait = db.escape(@product.display_trait)

        logfmt(msg: "Populating #{TABLE_NAME} table")

        txn_successful = db.transaction do |txn|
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
            INSERT INTO #{TABLE_NAME}_tmp (user_id, group_id)
            SELECT user_id, groups.id AS group_id
            FROM user_trait_values
            INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
            INNER JOIN groups ON groups.tracking_id = trait_values.value
            WHERE user_trait_values.trait_id = (
              SELECT id
              FROM user_traits
              WHERE name = "#{escaped_trait}"
            )
          ].squish)

          logfmt(msg: "Inserted new records into #{TABLE_NAME}_tmp table")

          txn.query(%[
            RENAME TABLE
              #{TABLE_NAME} TO #{TABLE_NAME}_old,
              #{TABLE_NAME}_tmp TO #{TABLE_NAME}
          ].squish)

          logfmt(msg: "Renamed #{TABLE_NAME} tables")

          txn.query("DROP TABLE #{TABLE_NAME}_old")
          txn.query("DROP TABLE #{TABLE_NAME}_tmp")

          logfmt(msg: "Dropped temp #{TABLE_NAME} tables")
        end

        if txn_successful
          logfmt(msg: "Created #{TABLE_NAME} table")
        else
          logfmt(msg: "Rolled back #{TABLE_NAME} table creation")
        end
      else
        logfmt(msg: "No users to group. Skipping #{TABLE_NAME} table creation.")
      end
    end
  end

  private

  def query_params
    {
      trait_scope: @product.display_trait_scope,
      display_trait: @product.display_trait
    }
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
