Types::PeopleType = GraphQL::ObjectType.define do
  name "People"

  field :count, !types.Int, hash_key: :count
  field :offset, !types.Int, hash_key: :offset
  field :limit, !types.Int, hash_key: :limit
  field :by, !types.String, hash_key: :by
  field :order, !Types::DirectionEnum, hash_key: :order
  field :result, !types[Types::PersonType], hash_key: :result
end
