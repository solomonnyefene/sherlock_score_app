module App
  class ProductsController < KmAuthenticatedController
    load_resource :product

    after_action :close_reporting_db_connection, only: %i(events)

    def update
      authorize! :update, @product

      @product.update(params.permit(:timezone))

      db.query(%[
        INSERT INTO config (timezone, lowercase_identifiers)
        VALUES (?, 1)
      ], params[:timezone])
    end

    def scores
      authorize! :read, @product

      @scores = @product.scores
    end

    def events
      authorize! :read, @product

      @events = db.events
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
