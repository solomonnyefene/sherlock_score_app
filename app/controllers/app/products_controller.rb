module App
  class ProductsController < KmAuthenticatedController
    load_resource :product

    def update
      authorize! :update, @product

      if @product.has_data?
        render_error status: 403, messages: ['Unable to change timezone']
      end

      # FIXME: this query hasn't been ported yet
      ReportingDB::Connection.for_product(@product) do |db|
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

      # FIXME: this query hasn't been ported yet
      ReportingDB::Connection.for_product(@product) do |db|
        @events = db.events
      end
    end

    def traits
      authorize! :read, @product

      # FIXME: this query hasn't been ported yet
      ReportingDB::Connection.for_product(@product) do |db|
        @traits = db.traits
      end
    end
  end
end
