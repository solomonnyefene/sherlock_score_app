module ReportingDB
  class Connection
    include AccountQueries
    include ActiveUserQueries
    include ActiveUsersQueries
    include EventsQueries
    include ParticleQueries
    include ScoresQueries
    include SegmentsQueries
    include SlackbotQueries
    include TraitQueries
    include GroupQueries
    include IntegrationWorkerQueries
    include UserQueries
    include OverTimeQueries
    include UtilQueries

    def self.for_product(product, &block)
      for_config(database: product.reporting_database, timezone: product.timezone, &block)
    end

    def self.raw(&block)
      for_config(database: nil, timezone: nil, &block)
    end

    def self.for_config(database:, timezone:, &_block)
      raise ArgumentError, 'No block was given' unless block_given?

      Query::Connection.open(database) do |connection|
        yield new(connection, timezone)
      end
    end

    private_class_method :for_config

    private_class_method :new

    def initialize(connection, timezone)
      @connection = connection
      @timezone = timezone
    end

    def query(sql, *args)
      @connection.query(sql, *args)
    end

    def escape(val)
      @connection.escape(val)
    end

    def close
      @connection.close
    end

    def transaction(&block)
      @connection.transaction(&block)
    end
  end
end
