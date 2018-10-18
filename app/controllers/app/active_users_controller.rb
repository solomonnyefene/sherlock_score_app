module App
  class ActiveUsersController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      with_reporting_db do |db|
        @active_user = db.active_user(@score.id, params.require(:id), {
          lookback: @score.lookback
        })
      end
    end

    private

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end
  end
end
