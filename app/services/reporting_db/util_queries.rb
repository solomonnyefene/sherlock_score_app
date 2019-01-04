module ReportingDB
  module UtilQueries
    def updated_at
      # FIXME: remove this legacy method
      Time.now
    end

    def has_data?
      query(%[
        SELECT count
        FROM user_event_counts_all_time
        WHERE count > 0
        LIMIT 1
      ]).to_a.any?
    end
  end
end
