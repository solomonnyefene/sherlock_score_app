module ReportingDB
  module ActiveUserQueries
    include Snippets

    def user_group(user_id)
      Query::Factory.new(self).users(
        user_id: user_id,
        profile_users_only: false,
        include: {
          group_id: true
        }
      ).pluck_first('group_id')
    end

    def user_first_seen(user_id)
      Query::Factory.new(self).users(
        user_id: user_id,
        profile_users_only: false,
        include: {
          first_seen: true
        }
      ).pluck_first('first_seen')
    end

    def user_last_seen(user_id, profile_id)
      # note: we only consider events from a scoring profile. "Last seen" is a misnomer; we show
      # "Last active" to the user
      Query::Factory.new(self).users(
        user_id: user_id,
        profile_id: profile_id,
        include: {
          last_seen: true
        }
      ).pluck_first('last_seen')
    end

    def active_user(profile_id, user_id)
      Query::Factory.new(self).users(
        user_id: user_id,
        profile_id: profile_id,
        profile_users_only: false,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          email: true
        }
      ).first
    end

    def score_over_time_for_user(profile_id, user_id)
      # FIXME: check for off-by-one error
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
          AND days_since_epoch < #{today}
        ORDER BY 1
      ], profile_id, user_id).to_a
    end
  end
end
