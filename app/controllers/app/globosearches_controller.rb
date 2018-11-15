module App
  class GlobosearchesController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      with_reporting_db do |db|
        @results = db.search_globally_for(params.require(:id), @score.id, {
          lookback: @score.lookback
        })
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
