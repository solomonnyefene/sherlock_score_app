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
end
