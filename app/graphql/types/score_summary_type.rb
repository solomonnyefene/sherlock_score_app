Types::ScoreSummaryType = GraphQL::ObjectType.define do
  name "ScoreSummary"

  field :avg_score, !types.Float, hash_key: "avg_score"
  field :total_score, !types.Float, hash_key: "total_score"
  field :active_users, !types.Int, hash_key: "active_users"
  field :score_over_time, !types[Types::OverTimeType], hash_key: "score_over_time"
end
