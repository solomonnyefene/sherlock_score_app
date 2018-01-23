module Queries
  class PersonController < Queries::QueryController
    def run
      render status: 404, json: { messages: ["User doesn't exist."] } && return if user_id.nil?

      traits = ::ReportingDB::User.traits(user_id)
      traits.each { |t| t['name'] = t['name'].humanize.titleize }.as_json

      recent_event_breakdown = ::ReportingDB::User.event_breakdown(user_id, lookback).as_json
      event_breakdown = inject_missing_events(recent_event_breakdown)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          traits: traits,
          event_breakdown: event_breakdown,
          score_over_time: [{ day: 0, score: 0.12 }]
        }
      }
    end

    private

    def inject_missing_events(event_breakdown)
      event_weights.each do |event_weight|
        event = event_weight['filter']['event']
        weight = event_weight['weight']
        breakdown = event_breakdown.find { |e| e['id'] == event }

        if breakdown.nil?
          event_breakdown << { id: event, weight: weight, totalCount: 0, totalRawScore: 0 }
        end
      end

      event_breakdown
    end

    def user_id
      @user_id ||= params[:user_id]
    end
  end
end
