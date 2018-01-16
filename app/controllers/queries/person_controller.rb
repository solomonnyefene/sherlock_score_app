module Queries
  class PersonController < Queries::QueryController
    def run
      render status: 404, json: { messages:["User doesn't exist."] } and return if user_id.nil?
      puts user_id
      crazy_query = traits_query + score_breakdown_query + score_by_day_query
      crazy_result = SCORE_DB.query(crazy_query)

      traits = crazy_result
                 .each{ |t| t["name"] = t["name"].humanize.titleize }
                 .as_json

      SCORE_DB.next_result

      event_breakdown = SCORE_DB.store_result.as_json

      # Inject missing events.
      event_weights.each do |event_weight|
        event = event_weight["filter"]["event"]
        weight = event_weight["weight"]
        breakdown = event_breakdown.find{ |e| e["id"] === event }

        if breakdown.nil?
          event_breakdown << { id: event, weight: weight, totalCount: 0, totalRawScore: 0 }
        end
      end

      SCORE_DB.next_result

      score_by_day = SCORE_DB.store_result.as_json

      # Calculate score history.
      score_over_time = (0..0).to_a.map do |day|
        lookback = (day..(day + days_ago)).map{ |d| score_by_day.find{ |s| s["days_ago"] === d } }
        raw_score = lookback.compact.reduce(0) { |sum, element| sum + element["total_raw_score"] }
        score = [(raw_score / quantile_score), 1.0].min
        { day: day, score: score, rawScore: raw_score }
      end

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          traits: traits,
          event_breakdown: event_breakdown,
          # score_by_day: score_by_day,
          score_over_time: score_over_time
        }
      }
    end

    private

    def events
      event_weights.map{|e| e["filter"]["event"]}
    end

    def event_weights
      score = current_user.products.first.scores.first
      score["config"]["event_weights"]
    end

    def score_by_day_query
      sums = []

      events.each do |event|
        sums << "
          SUM(
            CASE
              WHEN event_id = #{ event }
              THEN count
              ELSE 0
            END
          ) AS `#{ event }`
        "
      end

      "SELECT
        days_ago,
        SUM(count) AS total_count,
        SUM(score) AS total_raw_score,
        #{ sums.join(', ') }
      FROM user_event_scores
      WHERE user_id = #{ @user_id }
      GROUP BY days_ago;"
    end

    def score_breakdown_query
      "SELECT event_id as id,
        SUM(count) AS totalCount,
        weight,
        SUM(score) AS totalRawScore
      FROM user_event_scores
      WHERE days_ago < #{ days_ago }
        AND user_id = #{ user_id }
      GROUP BY event_id;"
    end

    def traits_query
      "SELECT
        name,
        first_value as firstValue,
        last_value as lastValue
      FROM user_traits_resolved_values
      JOIN traits t ON t.id = trait_id
      WHERE user_id = #{ user_id };"
    end

    def user_id_query
      "SELECT user_id
        FROM user_trait_values utv
          JOIN trait_values tv ON tv.id = utv.last_value_id
        WHERE utv.trait_id = (SELECT id FROM traits WHERE name = 'email')
          AND value = '#{ email }';"
    end

    def email
      params[:email]
    end

    def user_id
      if params[:user_id].nil?
        user_id_result = SCORE_DB.query(user_id_query, as: :array)
      end

      @user_id ||= params[:user_id] || user_id_result.as_json[0][0]
    end
  end
end
