module ReportingDB
  module EventsQueries
    include Snippets

    def count_events
      # FIXME: should take filters into consideration
      # when we use this for pagination
      query('SELECT COUNT(*) FROM events').first.values.first.to_i
    end

    def events_by_type(type, profile_id:, lookback:, by: 'total_users', order: 'DESC', limit: 50, offset: 0, group_id: nil, group_segment: nil, user_id: nil, user_segment: nil, active_users: false)
      # FIXME
      if by == 'total_users'
        by = 'user_count'
      elsif by == 'total_events'
        by = 'count'
      elsif by == 'total_groups'
        by = 'group_count'
      elsif by == 'total_score'
        by = 'score'
      elsif by == 'avg_score'
        by = 'avg_user_score'
      end

      ::Query::Factory.new(self).events(
        profile_id: profile_id,
        lookback: lookback,
        user_id: user_id,
        group_id: group_id,
        user_segment: user_segment,
        group_segment: group_segment,
        active_users: active_users,
        profile_only: type&.to_sym == :scored,
        non_profile_only: type&.to_sym == :nonscored,
        respect_user_blacklist: user_id.nil?,
        respect_group_blacklist: user_id.nil? && group_id.nil?,
        timezone: @timezone,
        include: {
          id: true,
          name: true,
          weight: true,
          count: true,
          user_count: true,
          group_count: true,
          score: true,
          avg_user_score: true,
          avg_times_per_user: true,
          percentage_of_total_score: true
        },
        order_by: by,
        desc: order.casecmp('desc').zero?,
        limit: limit,
        offset: offset
      ).map do |row|
        # FIXME
        row['total_events'] = row.delete('count')
        row['total_users'] = row.delete('user_count')
        row['total_groups'] = row.delete('group_count')
        row['total_score'] = row.delete('score')
        row['avg_score'] = row.delete('avg_user_score')
        row['percentage_of_total_score'] /= 100.0
        row
      end
    end
  end
end
