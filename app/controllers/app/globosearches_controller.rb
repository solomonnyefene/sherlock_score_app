module App
  class GlobosearchesController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      query = params.require(:id)
      product = @score.product

      ReportingDB::Connection.for_product(product)  do |db|
        @users = db.user_search(query, @score.id)
        @accounts = db.group_search(
          query,
          product.display_trait_scope,
          product.display_trait,
          @score.id
        )
        @events = db.events_search(query, @score.id, @score.lookback)
      end
    end
  end
end
