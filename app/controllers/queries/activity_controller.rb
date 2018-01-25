module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def index
      # TODO: These two queries could be condensed into one, see Activity class
      @result = if event_filter == 'scored'
                  ReportingDB::Activity.scored_events(query_params).as_json
                else
                  ReportingDB::Activity.all_events(query_params).as_json
                end

      # TODO: Move this into the query, SQL will be much faster than ruby
      @result.reject! { |row| events.include?(row['id']) } if event_filter == 'nonscored'
    end

    def event
      @lookback_in_days = lookback

      @result = ::ReportingDB::Activity.event(id, lookback: lookback, product: product).first
      @result['top_users'] = ::ReportingDB::Users.by_event(
        id,
        lookback: lookback,
        product: product,
        filters: {
          limit: 50,
          sort_by: 'count',
          sort_direction: 'DESC'
        }
      )

    end

    private

    def query_params
      { lookback: lookback, product: product }
    end

    def id
      params.permit(:id)

      params['id'] || null
    end

    def event_filter
      params.permit({
        event_filter: %w[all scored nonscored]
      })

      params['event_filter'] || DEFAULT_EVENT_FILTER
    end
  end
end
