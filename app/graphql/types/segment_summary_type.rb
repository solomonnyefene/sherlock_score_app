Types::SegmentSummaryType = GraphQL::ObjectType.define do
  name "SegmentSummary"

  field :count, !types.Int, hash_key: "count"
  field :avg_score, !types.Float, hash_key: "average_score"
end
