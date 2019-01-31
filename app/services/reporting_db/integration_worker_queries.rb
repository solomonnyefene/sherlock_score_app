module ReportingDB
  module IntegrationWorkerQueries
    def all_users(profile_id:)
      Query::Factory.new(self).users(
        profile_id: profile_id,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          email: true,
          group_id: true,
          segments: true
        }
      ).all
    end

    def all_groups(profile_id:, display_trait:, trait_scope:)
      Query::Factory.new(self).groups(
        # FIXME: should this select groups with no (non-blacklisted) users?
        # profile_groups_only: false,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          total_score: true,
          total_users: true,
          active_users: true,
          active_user_percentage: true,
          segments: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true
        }
      ).map do |row|
        # FIXME
        row['id_trait_value'] = row['tracking_id']
        row
      end
    end
  end
end
