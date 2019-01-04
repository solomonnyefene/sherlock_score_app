module ReportingDB
  module UtilQueries
    def updated_at
      # FIXME: remove this legacy method
      Time.now
    end

    def has_data?
      # note: there can't be traits/events/counts without there first being users/groups
      query('SELECT id FROM users LIMIT 1').any? || query('SELECT id FROM groups LIMIT 1').any?
    end
  end
end
