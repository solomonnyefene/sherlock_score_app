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
    users = SCORE_DB.query("SELECT user_id, 
      SUM(
        count * CASE event_id
          WHEN 3765 THEN 3.0
          WHEN 3835 THEN 9.0
          WHEN 3641 THEN 3.0
          WHEN 3644 THEN 7.0
          WHEN 3836 THEN 7.0
          WHEN 3592 THEN 5.0
          WHEN 3855 THEN 6.0
          WHEN 3616 THEN 3.0
          WHEN 3371 THEN 1.0
        END
      ) AS score
    FROM user_event_counts
    WHERE event_id IN (3765, 3835, 3641, 3644, 3836, 3592, 3855, 3616, 3371) 
      AND days_ago < 14
    GROUP BY user_id
    ORDER BY score DESC
    LIMIT 20", as: :array)

    render json: {
      users: users
    }
  end
end
