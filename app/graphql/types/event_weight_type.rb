Types::EventWeightType = GraphQL::ObjectType.define do
  name "EventWeight"

  # field :id, types.Int, hash_key: "id"
  field :id, !types.Int, hash_key: "id"
  field :name, !types.String, hash_key: "name"
  field :weight do
    type !types.Float
    resolve -> (event_weight, args, ctx) {
      event_weight["weight"].round(1)
    }
  end
  field :total_events, !types.Int, hash_key: "counts"
  field :total_weight, !types.Float, hash_key: "event_score"
  field :percent_of_total_score, !types.Float, hash_key: "percentage_of_total_score"
end
