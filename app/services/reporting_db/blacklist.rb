module ReportingDB
  module Blacklist
    BLACKLISTED_USERS_ONLY = 'SELECT user_id FROM user_blacklist'.freeze

    BLACKLISTED_USERS_FROM_GROUPS = %[
      SELECT user_id FROM user_groups INNER JOIN group_blacklist USING (group_id)
    ].squish.freeze

    BLACKLISTED_USERS = "#{BLACKLISTED_USERS_ONLY} UNION ALL #{BLACKLISTED_USERS_FROM_GROUPS}".freeze

    BLACKLISTED_GROUPS = 'SELECT group_id FROM group_blacklist'.freeze
  end
end
