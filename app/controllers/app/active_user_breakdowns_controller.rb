module App
  class ActiveUserBreakdownsController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      with_reporting_db do |db|
        user_id = params.require(:id)
        @breakdown = db.event_breakdown_for_user(@score.id, user_id, **query_params)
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

    def query_params
      params.permit(:limit, :offset, :order, :by, :lookback).to_h.symbolize_keys
    end
  end
end
