module Queries
  class QueryController < KmAuthenticatedController
    load_and_authorize_resource :score
    respond_to :json

    after_action :close_reporting_db_connection

    attr_reader :score

    def db
      begin
        @db ||= ReportingDB::Connection.new(product.reporting_database)
      rescue Mysql2::Error => e
        raise unless e.message.starts_with? 'Unknown database'
      end
    end

    def product
      @product ||= @score.product
    end

    def lookback
      @lookback ||= @score.lookback_in_days
    end

    def events
      @events ||= @score.events
    end

    def event_weights
      @event_weights ||= @score.event_weights
    end

    private

    def close_reporting_db_connection
      db.close unless db.nil?
    end
  end
end
