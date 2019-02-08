module ReportingDB
  module GroupQueries
    include Snippets

    def groups(profile_id:, display_trait:, trait_scope:, by: 'score', order:'DESC', limit: 50, offset: 0, segment_id: nil, active_groups: false, group_id: nil)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        group_id: group_id,
        respect_group_blacklist: group_id.nil?,
        segment_id: segment_id,
        active: active_groups,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        timezone: @timezone,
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
        },
        order_by: by,
        desc: order.casecmp('desc').zero?,
        limit: limit,
        offset: offset
      ).all
    end

    def top_groups_by_event(event_id:, profile_id:, display_trait:, trait_scope:, lookback: 7, limit: 20)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        event_id: event_id,
        event_lookback: lookback.to_i,
        timezone: @timezone,
        include: {
          id: true,
          name: true,
          event_count: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true
        },
        order_by: 'event_count',
        desc: true,
        limit: limit
      ).map do |row|
        # FIXME
        row['count'] = row.delete('event_count')
        row
      end
    end

    def top_accounts(profile_id, display_trait:, trait_scope:, limit: 10, **_options)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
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
