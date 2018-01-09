class MeController < AuthenticatedController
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
end
