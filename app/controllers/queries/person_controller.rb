module Queries
  class PersonController < Queries::QueryController
    def run
      render status: 404, json: { messages: ["User doesn't exist."] } && return if user_id.nil?

      traits = ::ReportingDB::Person::traits(user_id)
      traits.each { |t| t['name'] = t['name'].humanize.titleize }.as_json

      event_breakdown = ::ReportingDB::Person::event_breakdown(user_id, lookback).as_json

      # Inject missing events.
      event_weights.each do |event_weight|
        event = event_weight['filter']['event']
        weight = event_weight['weight']
        breakdown = event_breakdown.find { |e| e['id'] == event }

        if breakdown.nil?
          event_breakdown << { id: event, weight: weight, totalCount: 0, totalRawScore: 0 }
        end
      end

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          traits: traits,
          event_breakdown: event_breakdown,
          score_over_time: [{ day: 0, score: .12 }]
        }
      }
    end

    private

    def user_id
      @user_id ||= params[:user_id]
    end
  end
end
