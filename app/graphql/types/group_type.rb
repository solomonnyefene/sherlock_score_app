Types::GroupType = GraphQL::ObjectType.define do
  name "Group"

  field :id, !types.Int, hash_key: "id"
  field :name, !types.String, hash_key: "name"
  field :score, types.Float, hash_key: "score"
  field :count, !types.Int, hash_key: "count"
end
