Types::QuantileType = GraphQL::ObjectType.define do
  name "Quantile"

  field :bucket, !types.Int, hash_key: "bucket"
  field :count, !types.Int, hash_key: "count"
  field :segment_id do
    type types.Int
    resolve -> (quantile, args, ctx) {
      default_segment_id = [ nil, 4, 3, 2, 1 ][quantile["bucket"]]
      segment = Segment.find_by(product_id: ctx[:score].product_id, default_segment_id: default_segment_id)
      raise GraphQL::ExecutionError, "Can't find segment for bucket #{quantile["bucket"]}" unless segment

      segment.id
    }
  end
end
