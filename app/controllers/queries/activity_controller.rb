module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def index
      @lookback_in_days = lookback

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
