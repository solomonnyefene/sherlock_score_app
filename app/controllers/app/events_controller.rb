module App
  class EventsController < KmAuthenticatedController
    DEFAULT_BY = 'total_score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true

    def index
      authorize! :read, @score

      @sort_params = sort_params
      @lookback = params[:lookback] || DEFAULT_LOOKBACK
      breakdown_params = {
        profile_id: @score.id,
        lookback: @lookback,
        group_segment: params[:account_segment],
        user_segment: params[:user_segment],
        user_id: params[:user_id],
        group_id: params[:account_id],
        active_users: !!params[:active_users],
        **@sort_params
      }

      with_reporting_db do |db|
        # FIXME: should call db.count_events when pagination is implemented
        @total = 0
        @events = db.events_by_type(params[:scope] || :all, **breakdown_params)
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
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params
      {
        by: params[:by] || DEFAULT_BY,
        order: params[:order] || DEFAULT_ORDER,
        limit: params[:limit] || DEFAULT_LIMIT,
        offset: params[:offset] || DEFAULT_OFFSET
      }
    end
  end
end
