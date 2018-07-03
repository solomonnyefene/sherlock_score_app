Types::EventCountType = GraphQL::ObjectType.define do
  name "EventCount"

  # field :id, types.Int, hash_key: "id"
  field :name, !types.String, hash_key: "name"
  field :count, !types.Int, hash_key: "count"
end
