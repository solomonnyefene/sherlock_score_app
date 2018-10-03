Types::Event = GraphQL::ObjectType.define do
  name "Event"
  description "An event from the reporting database."

  field :id, !types.Int, hash_key: "id"
  field :name, !types.String, hash_key: "name"

  field :active_users, types.Int, hash_key: "active_users"
  field :total_events, types.Int, hash_key: "total_events"
  field :avg_events_per_user, types.Float, hash_key: "avg_times_per_user"
  field :avg_score_of_user, types.Float, hash_key: "avg_score"
  field :weight, types.Float, hash_key: "weight"
  field :total_score, types.Int, hash_key: "total_score"
  field :occurrences_over_time do
    type !types[!Types::OverTimeType]
    resolve -> (event, args, ctx) {
      ctx[:db].occurrences_over_time_for_event(
        event_id: event["id"],
        profile_id: ctx[:score].id
      )
    }
  end
  field :people_over_time do
    type !types[!Types::OverTimeType]
    resolve -> (event, args, ctx) {
      ctx[:db].people_over_time_for_event(
        event_id: event["id"],
        profile_id: ctx[:score].id
      )
    }
  end
  field :top_users do
    type !types[!Types::User]

    argument :lookback, !types.Int

    resolve -> (event, args, ctx) {
      ctx[:db].top_active_users_by_event(
        event["id"],
        profile_id: ctx[:score].id,
        lookback: args[:lookback] || ctx[:score].lookback
      )
    }
  end
  field :top_accounts do
    type !types[!Types::Account]

    argument :lookback, !types.Int

    resolve -> (event, args, ctx) {
      ctx[:db].top_groups_by_event(
        event_id: event["id"],
        profile_id: ctx[:score].id,
        display_trait: ctx[:score].product.account_display_name_mapping || 'name' || 'account name' || 'tracking_id',
        trait_scope: ctx[:score].product.account_id_mapping === 'group id' ? 'group' : 'user',
        lookback: args[:lookback] || ctx[:score].lookback)
    }
  end
end
