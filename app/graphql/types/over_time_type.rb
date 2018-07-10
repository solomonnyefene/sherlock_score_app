Types::OverTimeType = GraphQL::ObjectType.define do
  name "OverTime"
  field :days_ago, !types.Int, hash_key: "days_ago"
  field :weeks_ago, !types.Int, hash_key: "weeks_ago"
  field :count, !types.Int, hash_key: "count"
  field :score, !types.Float, hash_key: "score"
  field :active_users, !types.Int, hash_key: "active_users"
  field :avg_score, !types.Float, hash_key: "avg_score"
  field :total_score, !types.Float, hash_key: "total_score"
end
