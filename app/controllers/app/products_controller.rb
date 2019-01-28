module App
  class ProductsController < KmAuthenticatedController
    load_resource :product

    def update
      authorize! :update, @product

      ReportingDB::Connection.for_product(@product) do |db|
        if db.has_data?
          render_error status: 403, messages: ['Unable to change timezone']
        end

        DatabaseFactory.set_config(db, params[:timezone])
      end

      @product.update(params.permit(:timezone))
    end

    def scores
      authorize! :read, @product

      @scores = @product.scores
    end

    def events
      authorize! :read, @product

      ReportingDB::Connection.for_product(@product) do |db|
        @events = db.events
      end
    end

    def traits
      authorize! :read, @product

      ReportingDB::Connection.for_product(@product) do |db|
        @traits = db.traits
      end
    end
  end
end
