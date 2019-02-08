module ReportingDB
  module UserQueries
    include Snippets

    def users(profile_id:, by: 'score', order: 'DESC', limit: 50, offset: 0, segment_id: nil, active_users: false, user_id: nil, group_id: nil)
      ::Query::Factory.new(self).users(
        profile_users_only: true,
        profile_id: profile_id,
        segment_id: segment_id,
        group_id: group_id,
        respect_group_blacklist: group_id.nil?,
        user_id: user_id,
        respect_blacklist: user_id.nil?,
        active: active_users,
        timezone: @timezone,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          first_seen: true,
          last_seen: true,
          name: true,
          email: true,
          display_name: true
        },
        order_by: by,
        desc: order.casecmp('desc').zero?,
        limit: limit,
        offset: offset
      ).all
    end
  end
end
