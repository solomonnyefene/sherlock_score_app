module Queries
  class QueryController < KmAuthenticatedController
    load_and_authorize_resource :score
    respond_to :json

    after_action :close_reporting_db_connection

    attr_reader :score

    def db
      @db ||= ReportingDB::Connection.new(product.reporting_database, product.timezone)
    end

    def product
      @product ||= @score.product
    end

    def lookback
      @lookback ||= @score.lookback
    end

    def events
      @events ||= @score.events
    end

    def event_weights
      @event_weights ||= @score.event_weights
    end

    private

    def close_reporting_db_connection
      db.close
    end
  end
end
