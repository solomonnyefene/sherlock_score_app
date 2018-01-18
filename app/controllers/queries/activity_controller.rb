module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def run
      puts sql
      result = $reporting_db.query(sql)

      if event_filter === 'nonscored'
        result = result.select do |row|
          !events.include?(row['event_id'])
        end
      end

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

    def sql
      case event_filter
      when 'scored'
        scored_events_query
      when 'nonscored'
        all_events_query
      when 'all'
        all_events_query
      else
        scored_events_query
      end
    end

    def scored_events_query
      "
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          SUM(count) AS total_events,
          SUM(score) AS total_score
        FROM user_event_scores
          JOIN events ON id = event_id
        WHERE days_ago < #{ days_ago }
        GROUP BY event_id
        ORDER BY total_events DESC;
      "
    end

    def all_events_query
      "
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          SUM(*) AS total_events,
          SUM(score) AS total_score
        FROM user_event_counts
          JOIN events ON id = event_id
          LEFT JOIN current_user_scores_#{ days_ago }d USING (user_id)
        WHERE days_ago < #{ days_ago }
        GROUP BY event_id
        ORDER BY total_events DESC;
      "
    end


    def events
      score = current_user.products.first.scores.first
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
