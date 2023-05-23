module App
  class ProductsController < KmAuthenticatedController
    load_resource :product

    def update
      authorize! :update, @product

      if @product.has_data?
        render_error status: 403, messages: ['Unable to change timezone']
      end
      ReportingDatabaseFactory.set_config(@product.reporting_database, params[:timezone])
      @product.update(params.permit(:timezone))
      @product.scores.each(&:touch)
    end
  end
end
