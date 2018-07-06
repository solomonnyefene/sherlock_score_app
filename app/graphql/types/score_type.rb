Types::ScoreType = GraphQL::ObjectType.define do
  name "Score"
  description "A scoring model"

  field :id, !types.Int
  field :name do
    type !types.String
    resolve -> (score, args, ctx) {
      score.name || "Score ##{score.id}"
    }
  end
  field :lookback, !Types::LookbackEnum
  field :product_id, !types.ID
  field :filter, !types[Types::JSONType]

  field :product do
    type !Types::ProductType
    resolve -> (score, args, ctx) {
      score.product
    }
  end

  field :last_export do
    type types.String
    resolve -> (score, args, ctx) {
      ctx[:db].updated_at
    }
  end

  field :quantiles do
    type !types[!Types::QuantileType]
    resolve -> (score, args, ctx) {
      ctx[:db].score_quantiles(
        score.id,
        lookback: score.lookback
      )
    }
  end

  field :active_users_over_time do
    type !types[Types::OverTimeType]
    resolve -> (score, args, ctx) {
      db = ReportingDB::Connection.new(score.product.reporting_database)
      over_time = db.active_users_over_time(score.id, lookback: score.lookback)
      db.close

      over_time
    }
  end

  field :over_time do
    type !types[Types::OverTimeType]
    resolve -> (score, args, ctx) {
      db = ReportingDB::Connection.new(score.product.reporting_database)
      over_time = db.score_over_time(score.id, lookback: score.lookback)
      db.close

      over_time
    }
  end

  field :summary do
    type !Types::ScoreSummaryType
    resolve -> (score, args, ctx) {
      db = ReportingDB::Connection.new(score.product.reporting_database)
      summary = {
        "avg_score" => db.average_score(score.id, lookback: score.lookback),
        "total_score" => db.total_score(score.id, lookback: score.lookback),
        "active_users" => db.count_active_users(score.id, lookback: score.lookback),
        "score_over_time" => db.score_over_time(score.id, lookback: score.lookback)
      }
      db.close
      summary
    }
  end

  field :event_weights do
    type !types[!Types::EventWeightType]
    resolve -> (score, args, ctx) {
      db = ReportingDB::Connection.new(score.product.reporting_database)
      event_weights = db.event_weights(score.id)
      db.close

      event_weights
    }
  end

  field :breakdown do
    type !types[!Types::EventWeightType]
    resolve -> (score, args, ctx) {
      db = ReportingDB::Connection.new(score.product.reporting_database)
      events = db.score_breakdown(score.id, lookback: score.lookback)
      db.close

      events
    }
  end

  field :events do
    type !types[Types::EventType]
    argument :filter, Types::EventFilterEnum, default_value: "SCORED"
    argument :lookback, types.Int
    argument :offset, types.Int, default_value: 0
    argument :limit, types.Int, default_value: 50
    argument :by, types.String, default_value: "active_users"
    argument :order, Types::DirectionEnum, default_value: "DESC"
    resolve -> (score, args, ctx) {
      ctx[:db].events_by_type(
        args[:filter].downcase,
        profile_id: score.id,
        score_lookback: score.lookback,
        event_lookback: args[:lookback] || score.lookback,
        limit: args[:limit],
        offset: args[:offset],
        by: args[:by],
        order: args[:order]
      )
    }
  end

  field :people do
    type !Types::PeopleType
    argument :offset, types.Int, default_value: 0
    argument :limit, types.Int, default_value: 50
    argument :by, types.String, default_value: "score"
    argument :order, Types::DirectionEnum, default_value: "DESC"
    resolve -> (score, args, ctx) {
      {
        count: ctx[:db].count_active_users(score.id, lookback: score.lookback),
        limit: args[:limit],
        offset: args[:offset],
        by: args[:by],
        order: args[:order],
        result: ctx[:db].active_users(
          score.id,
          lookback: score.lookback,
          limit: args[:limit],
          offset: args[:offset],
          by: args[:by],
          order: args[:order]
        )
      }
    }
  end

  field :total_groups do
    type !types.Int
    resolve -> (score, args, ctx) {
      ctx[:db].count_groups # Profile scope
    }
  end
  field :groups do
    type !types[Types::GroupType]
    argument :offset, types.Int, default_value: 0
    argument :limit, types.Int, default_value: 50
    argument :by, types.String, default_value: "score"
    argument :order, Types::DirectionEnum, default_value: "DESC"
    resolve -> (score, args, ctx) {
     ctx[:db].groups(
        display_trait: ctx[:score].product.account_display_name_mapping || 'name' || 'account name' || 'tracking_id',
        trait_scope: ctx[:score].product.account_id_mapping === 'group id' ? 'group' : 'user',
        limit: args[:limit],
        offset: args[:offset],
        by: args[:by],
        order: args[:order]
      )
    }
  end
end
