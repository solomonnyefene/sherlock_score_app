module FilterTree
  class AccountMemberFilter < FilterTree::Filter
    validates :scope, inclusion: { in: %w[user], message: 'must be "user"' }

    def build_query
      'SELECT user_id FROM user_groups'
    end
  end
end
