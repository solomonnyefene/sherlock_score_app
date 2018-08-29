module ReportingDB
  module Blacklist
    BLACKLISTED_USERS = %[
      SELECT user_id FROM user_blacklist
        UNION ALL
      SELECT user_id FROM user_groups INNER JOIN group_blacklist USING (group_id)
    ].squish.freeze

    BLACKLISTED_GROUPS = 'SELECT group_id FROM group_blacklist'.freeze
  end
end
