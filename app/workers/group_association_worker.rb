class GroupAssociationWorker
  include Sidekiq::Worker

  TABLE_NAME = 'user_groups'.freeze
  DEFAULT_LEVEL = :info

  def perform(product_id)
    @product = Product.find(product_id)

    with_reporting_db do |db|
      grouped_users = db.group_users(query_params).map { |result| to_insert_value(result) }

      if grouped_users.any?
        logfmt(msg: "Creating #{TABLE_NAME} table", users: grouped_users.count)

        db.transaction do |txn|
          txn.query("CREATE TABLE IF NOT EXISTS #{TABLE_NAME}")
          txn.query("TRUNCATE TABLE #{TABLE_NAME}")
          txn.query(%[
            INSERT INTO #{TABLE_NAME} (user_id, group_id)
            VALUES #{grouped_users.join(',')};
          ].squish)
        end

        logfmt(msg: "Created #{TABLE_NAME} table", users: grouped_users.count)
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
    db = ReportingDB::Connection.new(@product.reporting_database)

    yield db

    db.close
  rescue Mysql2::Error => e
    logfmt(level: :error, msg: e.message)
  ensure
    db.close
  end

  def to_insert_value(result)
    "(#{result['user_id']},#{result['group_id']})"
  end
end
