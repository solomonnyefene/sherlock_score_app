module FilterTree
  class AccountMemberFilter < FilterTree::Filter
    validates :scope, inclusion: { in: %w[user], message: 'must be "user"' }

    # This is an internal filter used by alerts so don't bother making this configurable
    # We don't want to alert on groups with only one member since the member is probably
    # new and we already have an alert for new users
    MIN_USERS = 2

    def build_query
      %(
        SELECT user_id FROM user_groups
        WHERE group_id IN (
          SELECT group_id
          FROM user_groups
          GROUP BY 1
          HAVING COUNT(*) >= #{MIN_USERS}
        )
      )
    end
  end
end
