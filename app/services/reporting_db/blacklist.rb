module ReportingDB
  module Blacklist
    BLACKLISTED_USERS = 'SELECT user_id FROM user_blacklist'.freeze

    BLACKLISTED_GROUPS = 'SELECT group_id FROM group_blacklist'.freeze
  end
end
