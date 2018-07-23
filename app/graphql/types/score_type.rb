Types::ScoreType = GraphQL::ObjectType.define do
  name "ScoreType"
  description "A scoring profile from the application database."
  guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, score) }

  field :id, !types.Int
  field :name do
    type !types.String
    resolve -> (score, args, ctx) {
      score.name || "Score ##{score.id}"
    }
  end
  field :lookback, !Types::LookbackEnum
  field :product_id, !types.ID
  field :filter, Types::JSONType
  field :status, !types.String
  field :status_changed_at do
    type !types.String
    resolve -> (score, args, ctx) {
      score.status_changed_at.iso8601
    }
  end

  field :product do
    type !Types::Product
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
      ctx[:db].active_users_over_time(score.id, lookback: score.lookback)
    }
  end

  field :over_time do
    type !types[Types::OverTimeType]
    resolve -> (score, args, ctx) {
      ctx[:db].score_over_time(score.id, lookback: score.lookback)
    }
  end

  field :summary do
    type !Types::ScoreSummaryType
    resolve -> (score, args, ctx) {
      db = ctx[:db]
      {
        "avg_score" => db.average_score(score.id, lookback: score.lookback),
        "total_score" => db.total_score(score.id, lookback: score.lookback),
        "active_users" => db.count_active_users(score.id, lookback: score.lookback),
        "score_over_time" => db.score_over_time(score.id, lookback: score.lookback)
      }
    }
  end

  field :event_weights do
    type !types[!Types::EventWeightType]
    resolve -> (score, args, ctx) {
      ctx[:db].event_weights(score.id)
    }
  end

  field :breakdown do
    type !types[!Types::EventWeightType]
    resolve -> (score, args, ctx) {
      ctx[:db].score_breakdown(score.id, lookback: score.lookback)
    }
  end

  field :total_groups do
    type !types.Int
    resolve -> (score, args, ctx) {
      ctx[:db].count_groups(score.id)
    }
  end
end
