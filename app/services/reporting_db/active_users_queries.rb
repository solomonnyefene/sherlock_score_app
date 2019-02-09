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
  end
end
