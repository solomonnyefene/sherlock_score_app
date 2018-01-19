module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def run
      if event_filter === 'scored'
        @result = ::ReportingDB::Activity.scored_events(lookback: lookback)
      else
        @result = ::ReportingDB::Activity.all_events(lookback: lookback)
      end

      if event_filter === 'nonscored'
        @result = @result.select do |row|
          !events.include?(row['event_id'])
        end
      end

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          lookback_in_days: lookback,
          activity: @result
        }
      }
    end

    private

    def events
      events = score["config"]["event_weights"].map{|e| e["filter"]["event"]}
    end

    def event_filter
      params.permit({
        event_filter: ["all", "scored", "nonscored"]
      })

      params['event_filter'] || DEFAULT_EVENT_FILTER
    end
  end
end
