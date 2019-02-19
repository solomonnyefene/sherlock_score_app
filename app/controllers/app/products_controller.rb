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

      @events = @product.query do |query|
        query.events(include: { id: true, name: true, count: true }).all
      end
    end

    def traits
      authorize! :read, @product

      @traits = @product.query do |query|
        %w[user group].flat_map do |scope|
          query.traits(
            scope: scope,
            include: { id: true, name: true }
          ).map do |row|
            row['scope'] = scope
            row
          end
        end
      end
    end
  end
end
