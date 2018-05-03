module Queries
  class ActivityController < Queries::QueryController
    def index
      @result, @total = db.events_by_type(params[:event_filter], all_params)
      @lookback = params[:lookback] || lookback
    end

    def show
      @result = db.find_event(params[:id], query_params).first
      @top_users = db.top_active_users_by_event(params[:id], query_params)
      @top_groups = db.top_groups_by_event(params[:id], query_params)
      @occurrences_over_time = db.occurrences_over_time_for_event(params[:id])
      @people_over_time = db.people_over_time_for_event(params[:id])
      @last_export = db.updated_at
      @lookback = params[:lookback] || lookback
    end

    private

    def all_params
      params.permit(:limit, :offset, :order, :by, :lookback).merge(query_params).to_h.symbolize_keys
    end

    def query_params
      { lookback: params[:lookback] || lookback }
    end
  end
end
