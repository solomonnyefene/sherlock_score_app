module Queries
  class QueryController < KmAuthenticatedController
    load_and_authorize_resource :score
    respond_to :json

    before_action :open_reporting_db_connections
    after_action :close_reporting_db_connections

    attr_reader :score

    CENSORING_PERCENTILE = 0.9

    # TODO: Move this out of the controller
    def quantile_score
      db = ReportingDB::Base.database_for(product)
      sql = "SELECT #{db}.quantile_score(#{CENSORING_PERCENTILE}, #{lookback});"

      $reporting_db.query(sql, as: :array).first.first
    end

    def product
      @product ||= @score.product
    end

    def lookback
      @lookback ||= @score.lookback_in_days
    end

    def events
      @events ||= @score.events
    end

    def event_weights
      @event_weights ||= @score.event_weights
    end

    private

    def open_reporting_db_connections
      ReportingDB::Base.open
    end

    def close_reporting_db_connections
      ReportingDB::Base.close
    end
  end
end
