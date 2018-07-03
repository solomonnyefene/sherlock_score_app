Types::TraitType = GraphQL::ObjectType.define do
  name "Trait"

  field :name, !types.String, hash_key: "name"
  field :value, !types.String, hash_key: "lastValue"
end
