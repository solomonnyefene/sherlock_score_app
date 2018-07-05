Types::GroupType = GraphQL::ObjectType.define do
  name "Group"

  field :id, !types.Int, hash_key: "id"
  field :tracking_id, !types.Int, hash_key: "tracking_id"
  field :name, !types.String, hash_key: "name"
  field :score, types.Float, hash_key: "score"
  field :count, !types.Int, hash_key: "count"
  field :active_users, !types.Int, hash_key: "active_users"
  field :total_users, !types.Int, hash_key: "total_users"
  field :active_user_percentage, !types.Float, hash_key: "active_user_percentage"

  field :excluded do
    type !types.Boolean
    resolve -> (group, args, ctx) {
      !ctx[:db].group_blacklisted?(group["id"], ctx[:score].id).nil?
    }
  end

  field :traits do
    type !types[!Types::TraitType]
    resolve -> (group, args, ctx) {
      ctx[:db].traits_for_group(group["id"])
    }
  end

  field :active_people do
    type !Types::PeopleType
    argument :offset, types.Int, default_value: 0
    argument :limit, types.Int, default_value: 50
    argument :by, types.String, default_value: "score"
    argument :order, Types::DirectionEnum, default_value: "DESC"
    resolve -> (group, args, ctx) {
      {
        count: ctx[:db].count_active_users_for_group(group["id"], ctx[:score].id, lookback:ctx[:score].lookback),
        limit: args[:limit],
        offset: args[:offset],
        by: args[:by],
        order: args[:order],
        result: ctx[:db].user_event_breakdown_for_group(
          group["id"],
          ctx[:score].id,
          lookback: ctx[:score].lookback,
          limit: args[:limit],
          offset: args[:offset],
          by: args[:by],
          order: args[:order]
        )
      }
    }
  end

  field :total_people_count do
    type !types.Int
    resolve -> (group, args, ctx) {
      ctx[:db].count_total_users_for_group(group["id"], ctx[:score].id)
    }
  end
end
