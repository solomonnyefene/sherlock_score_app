module ReportingDB
  module GroupQueries
    include Snippets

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
  end
end
