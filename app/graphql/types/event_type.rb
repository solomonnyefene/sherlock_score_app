Types::EventType = GraphQL::ObjectType.define do
  name "Event"

  field :id, !types.Int, hash_key: "id"
  field :name, !types.String, hash_key: "name"

  field :active_users, types.Int, hash_key: "active_users"
  field :total_events, types.Int, hash_key: "total_events"
  field :avg_events_per_user, types.Int, hash_key: "avg_times_per_user"
  field :avg_score_of_user, types.Float, hash_key: "avg_score"
  field :occurrences_over_time do
    type !types[!Types::OverTimeType]
    resolve -> (event, args, ctx) {
      ctx[:db].occurrences_over_time_for_event(event["id"])
    }
  end
  field :people_over_time do
    type !types[!Types::OverTimeType]
    resolve -> (event, args, ctx) {
      ctx[:db].people_over_time_for_event(event["id"])
    }
  end
  field :top_people do
    type !types[!Types::PersonType]
    resolve -> (event, args, ctx) {
      ctx[:db].top_active_users_by_event(
        event["id"],
        profile_id: ctx[:score].id,
        lookback: args[:lookback] || ctx[:score].lookback
      )
    }
  end
  field :top_groups do
    type !types[!Types::GroupType]
    resolve -> (event, args, ctx) {
      ctx[:db].top_groups_by_event(event["id"], ctx[:score].id, lookback: ctx[:lookback] || ctx[:score].lookback)
    }
  end
end
