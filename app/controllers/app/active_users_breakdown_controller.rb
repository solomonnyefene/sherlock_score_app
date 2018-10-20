module App
  class ActiveUsersBreakdownController < KmAuthenticatedController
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
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end

    def query_params
      params.permit(:limit, :offset, :order, :by, :lookback).to_h.symbolize_keys
    end
  end
end
