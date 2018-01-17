module Queries
  class ActivityController < Queries::QueryController
    DEFAULT_EVENT_FILTER = 'scored'.freeze

    def run
      puts event_filter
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
      SELECT event_id,
        COUNT(DISTINCT user_id) AS active_users,
        SUM(count) AS total_events,
        ROUND(SUM(score) / COUNT(DISTINCT user_id), 1) AS avg_score
      FROM user_event_scores
      WHERE days_ago < #{ days_ago }
      GROUP BY event_id;
      "
    end

    def all_events_query
      "
        SELECT event_id,
          COUNT(DISTINCT user_id) AS active_users,
          COUNT(*) AS total_events,
          SUM(score) AS total_score
        FROM user_event_counts
          LEFT JOIN (
            SELECT user_id, LEAST(SUM(score) / #{ quantile_score }, 1.0) AS score
            FROM user_event_scores
            WHERE days_ago < #{ days_ago }
            GROUP BY user_id
          ) user_scores USING (user_id)
        WHERE days_ago < #{ days_ago }
        GROUP BY event_id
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
