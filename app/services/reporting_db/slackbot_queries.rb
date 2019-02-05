module ReportingDB
  module SlackbotQueries
    include Snippets

    def search_globally_for(query, profile_id, limit: 5, **_options)
      ::Query::Factory.new(self).users(
        profile_users_only: true,
        profile_id: profile_id,
        matches: query,
        respect_blacklist: false,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          email: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
    end

    def search_globally_for_account(user_query: '', profile_id:, display_trait:, trait_scope:, limit: 10, **_options)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        respect_blacklist: false,
        matches: user_query,
        include: {
          id: true,
          name: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
    end
  end
end
