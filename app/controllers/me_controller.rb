class MeController < AuthenticatedController
  skip_before_action :verify_authenticity_token
  respond_to :json

  # @TODO Use jbuilder to restrict the columns returned.
  def get
    render json: {
      success: true,
      data: {
        currentUser: current_user
      }
    }, status: 200
  end

  def top_users
    score = current_user.products.first.scores.first
    whens = []
    score["config"]["event_weights"].each do |event|
      whens << "WHEN #{event["filter"]["event"]} THEN #{event["weight"].to_f}"
    end
    events = score["config"]["event_weights"].map{|e| e["filter"]["event"]}

    sql = "SELECT user_id,
      SUM(
        count * CASE event_id
          #{whens.join(' ')}
        END
      ) AS score
    FROM user_event_counts
    WHERE event_id IN (#{events.join(',')})
      AND days_ago < 14
    GROUP BY user_id
    ORDER BY score DESC"

    users = SCORE_DB.query(sql, as: :array)

    render json: {
      users: users
    }
  end

  def segment_counts
    score = current_user.products.first.scores.first
    whens = []
    score["config"]["event_weights"].each do |event|
      whens << "WHEN #{event["filter"]["event"]} THEN #{event["weight"].to_f}"
    end
    events = score["config"]["event_weights"].map{|e| e["filter"]["event"]}

    sql = "SELECT user_id,
      SUM(
        count * CASE event_id
          #{whens.join(' ')}
        END
      ) AS score
    FROM user_event_counts
    WHERE event_id IN (#{events.join(',')})
      AND days_ago < 14
    GROUP BY user_id
    ORDER BY score DESC"

    users = SCORE_DB.query(sql, as: :array)

    top = users.first[1]
    percentiles = [
      top * 0.9 * 0.75,
      top * 0.9 * 0.5,
      top * 0.9 * 0.25,
      0
    ]

    segments = [
      users.select {|user| user[1] >= percentiles[0] },
      users.select {|user| (user[1] < percentiles[0] and user[1] >= percentiles[1]) },
      users.select {|user| (user[1] < percentiles[1] and user[1] >= percentiles[2]) },
      users.select {|user| (user[1] < percentiles[2] and user[1] >= percentiles[3]) }
    ]

    segment_data = []
    segments.each do |segment|
      sum = 0
      segment.each{ |el| sum += el[1] }
      avg = (sum / segment.count) / (top * 0.9) * 100
      if avg > 100
        avg = 100
      end

      segment_data << {
        count: segment.count,
        average: avg.to_i
      }
    end

    render json: {
      segments: segment_data
    }
  end

  def activity
    score = current_user.products.first.scores.first
    whens = []
    score["config"]["event_weights"].each do |event|
      whens << "WHEN #{event["filter"]["event"]} THEN #{event["weight"].to_f}"
    end
    events = score["config"]["event_weights"].map{|e| e["filter"]["event"]}

    sql = "SELECT u.event_id,
        COUNT(u.event_id) AS active_users,
        (SELECT SUM(e.count) FROM event_counts e WHERE e.event_id = u.event_id AND e.days_ago < 7) AS total_count,
        /* avg_times_per_user = total_count / active_users */
        ROUND(SUM(
          count * CASE u.event_id
            #{whens.join(' ')}
          END
        ) / COUNT(u.user_id), 1) AS avg_user_score
      FROM user_event_counts u
      WHERE u.event_id IN (#{events.join(',')})
        AND u.days_ago < 7
      GROUP BY u.event_id
      ORDER BY active_users DESC"

    result = SCORE_DB.query(sql, as: :array)
    puts 'hello'
    render json: {
      success: true,
      data: result.as_json
    }
  end
end
