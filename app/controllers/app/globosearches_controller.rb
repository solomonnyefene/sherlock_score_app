module App
  class GlobosearchesController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      query = params.require(:id)
      product = @score.product

      with_reporting_db do |db|
        @users = db.user_search(query, @score.id, @score.lookback)
        @accounts = db.group_search(
          query,
          product.display_trait_scope,
          product.display_trait,
          @score.id,
          @score.lookback
        )
        @events = db.events_search(query, @score.id, @score.lookback)
      end
    end

    private

    def with_reporting_db(&_block)
      product = @score.product
      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

      begin
        yield db
      ensure
        db.close
      end
    end
  end
end
