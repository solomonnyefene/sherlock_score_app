module ReportingDB
  module ActiveUserQueries
    include Snippets

    def user_first_seen(user_id)
      ::Query::Factory.new(self).users(
        user_id: user_id,
        respect_blacklist: false,
        profile_users_only: false,
        include: {
          first_seen: true
        }
      ).pluck_first('first_seen')
    end

    def user_last_seen(user_id, profile_id)
      # note: we only consider events from a scoring profile. "Last seen" is a misnomer; we show
      # "Last active" to the user
      ::Query::Factory.new(self).users(
        profile_users_only: false,
        user_id: user_id,
        respect_blacklist: false,
        profile_id: profile_id,
        include: {
          last_seen: true
        }
      ).pluck_first('last_seen')
    end
  end
end
