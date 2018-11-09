module App
  class ProductsController < KmAuthenticatedController
    load_resource :product

    after_action :close_reporting_db_connection, only: %i(events)

    def scores
      authorize! :read, @product

      @scores = @product.scores
    end

    def events
      authorize! :read, @product

      @events = db.select_all_events
    end

    def traits
      authorize! :read, @product

      @traits = db.traits
    end

    private

    def db
      @db ||= ReportingDB::Connection.new(@product.reporting_database, @product.timezone)
    end

    def close_reporting_db_connection
      db.close
    end
  end
end
