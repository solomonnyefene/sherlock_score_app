module Queries
  class ActivityController < Queries::QueryController
    def index
      @result = db.events_by_type(params[:event_filter], query_params)
    end

    def show
      @result = db.find_event(params[:id], query_params)
      @result[:top_users] = db.top_active_users_by_event(
        event_id: params[:id],
        lookback: lookback
      )
    end

    private

    def query_params
      { lookback: lookback }
    end
  end
end
