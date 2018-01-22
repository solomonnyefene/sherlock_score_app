module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def index
      @lookback_in_days = lookback

      @result = if event_filter == 'scored'
                  ::ReportingDB::Activity.scored_events(lookback: lookback)
                else
                  ::ReportingDB::Activity.all_events(lookback: lookback)
                end

      @result = @result.reject { |row| events.include?(row['id']) } if event_filter == 'nonscored'
    end

    private

    def events
      score['config']['event_weights'].map { |e| e['filter']['event'] }
    end

    def event_filter
      params.permit({
        event_filter: %w[all scored nonscored]
      })

      params['event_filter'] || DEFAULT_EVENT_FILTER
    end
  end
end
