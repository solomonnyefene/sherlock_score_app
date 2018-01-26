module Queries
  class ActivityController < Queries::QueryController
    def index
      @result = db.events_by_type(params[:event_filter], query_params)
    end

    def show
      @result = db.find_event(id, query_params)
    end

    private

    def query_params
      { lookback: lookback }
    end
  end
end
