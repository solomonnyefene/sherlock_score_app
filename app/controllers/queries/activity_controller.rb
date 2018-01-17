module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def run
      puts event_filter
      result = $reporting_db.query(scored_events_query, as: :array)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          lookback_in_days: days_ago,
          activity: result
        }
      }
    end

    private

    def scored_events_query
      "
      SELECT event_id,
        COUNT(DISTINCT user_id) AS active_users,
        SUM(count) AS total_events,
        ROUND(SUM(score) / COUNT(DISTINCT user_id), 1) AS avg_score
      FROM user_event_scores
      WHERE days_ago < #{ days_ago }
      GROUP BY event_id;
      "
    end

    def event_filter
      params.permit({
        event_filter: ["all", "scored", "nonscored"]
      })

      params['event_filter'] || DEFAULT_EVENT_FILTER
    end
  end
end
