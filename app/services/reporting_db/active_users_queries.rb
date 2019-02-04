module ReportingDB
  module ActiveUsersQueries
    include Snippets

    def count_all_users_within_lookback(lookback: 7)
      # FIXME: should we include users who did events today?
      query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_event_counts_by_day
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
      ], lookback).first.values.first
    end

    def top_active_users(profile_id, limit: 10, **_options)
      ::Query::Factory.new(self).users(
        profile_users_only: true,
        profile_id: profile_id,
        active: true,
        timezone: @timezone,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          name: true,
          email: true,
          display_name: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
    end

    def top_active_users_by_event(event_id, profile_id:, lookback: 7, limit: 50)
      ::Query::Factory.new(self).users(
        profile_users_only: true,
        profile_id: profile_id,
        event_id: event_id,
        event_lookback: lookback.to_i,
        timezone: @timezone,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          name: true,
          email: true,
          display_name: true,
          event_count: true
        },
        order_by: 'event_count',
        desc: true,
        limit: limit
      ).map do |row|
        # FIXME
        row['count'] = row.delete('event_count')
        row
      end
    end
  end
end
