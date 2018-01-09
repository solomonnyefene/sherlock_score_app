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

    segment_counts = [
      users.select {|user| user[1] >= percentiles[0] }.count,
      users.select {|user| (user[1] < percentiles[0] and user[1] >= percentiles[1]) }.count,
      users.select {|user| (user[1] < percentiles[1] and user[1] >= percentiles[2]) }.count,
      users.select {|user| (user[1] < percentiles[2] and user[1] >= percentiles[3]) }.count
    ]

    render json: {
      segments: segment_counts
    }
  end
end
