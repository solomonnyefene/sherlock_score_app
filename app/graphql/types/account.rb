GROUP_HASH_KEY_BLACKLIST = ["id", "created_at", "name", "score", "score_yesterday", "score_last_period", "score_change"]

Types::Account = GraphQL::ObjectType.define do
  name "Account"
  description "An account from the reporting database."
  implements Interfaces::Subject

  field :id, !types.Int, hash_key: "id"
  field :account_id, !types.Int, hash_key: "id"
  field :count, types.Float, hash_key: "count"
  field :score, types.Float, hash_key: "score"
  field :score_change, types.Float, hash_key: "score_change"
  field :score_last_period, types.Float, hash_key: "score_last_period"
  field :active_users, !types.Int, hash_key: "active_users"
  field :total_users, !types.Int, hash_key: "total_users"
  field :active_user_percentage, !types.Float, hash_key: "active_user_percentage"
  field :tracking_id, !types.String, hash_key: "tracking_id"

  field :name do
    type types.String
    resolve -> (account, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      product = score.product

      if account.has_key?('name')
        account['name']
      else
        db.group_name(
          group_id: account['id'],
          display_trait: product.display_trait,
          trait_scope: product.display_trait_scope,
        )
      end
    }
  end

  field :score_over_time do
    type !types[!Types::OverTimeType]
    resolve -> (account, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.score_over_time_for_account(
        score.id,
        account['id'],
        lookback: score.lookback
      )
    }
  end

  field :excluded do
    type !types.Boolean
    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.group_blacklisted?(group["id"], score.id).present?
    }
  end

  field :traits do
    type !types[!Types::Trait]
    resolve -> (group, args, ctx) {
      ctx[:db].traits_for_group(group["id"])
    }
  end

  field :segments do
    type !types[!Types::Segment]
    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      segment_ids = db.segment_ids_by_group(group["id"], score.id)
      Segment.where(id: segment_ids, score_id: score.id)
    }
  end

  field :activity_breakdown do
    type !types[!Types::Event]

    argument :lookback, types.Int, default_value: 30

    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.events_by_type(
        'all',
        profile_id: score.id,
        score_lookback: score.lookback,
        event_lookback: args.lookback,
        limit: 100,
        offset: 0,
        by: "active_users",
        order: "DESC",
        group_id: group["id"]
      )
    }
  end

  field :first_seen_date do
    type types.Int
    resolve -> (group, args, ctx) {
      db = ctx[:db]

      db.group_first_seen_date(group["id"])
    }
  end

  field :last_seen do
    type !types.Int
    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.group_last_seen(group["id"], score.id)
    }
  end

  field :events do
    type !types[!Types::EventCountType]
    resolve -> (person, args, ctx) {
      counts = person.select { |key, value| !GROUP_HASH_KEY_BLACKLIST.include? key }
      counts.to_a.map do |count|
        { "name" => count.first, "count" => count.second }
      end
    }
  end

  field :active_people do
    type !Types::UserList

    argument :first, types.Int, default_value: 50
    argument :after, types.Int, default_value: 0
    argument :order, Enums::Order, default_value: "DESC"
    argument :by, types.String, default_value: "score"

    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      {
        total: db.count_active_users_for_group(group["id"], score.id, lookback: score.lookback),
        first: args.first,
        after: args.after,
        order: args.order,
        by: args.by,
        results: db.user_event_breakdown_for_group(
          group["id"],
          score.id,
          lookback: score.lookback,
          limit: args.first,
          offset: args.after,
          by: args.by,
          order: args.order
        )
      }
    }
  end

  field :total_people_count do
    type !types.Int
    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.count_total_users_for_group(group["id"], score.id)
    }
  end

  field :total_active_people_count do
    type !types.Int
    resolve -> (group, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.count_active_users_for_group(group["id"], score.id, lookback: score.lookback)
    }
  end

end
