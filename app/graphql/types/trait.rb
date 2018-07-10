Types::Trait = GraphQL::ObjectType.define do
  name "Trait"
  description "A trait from the reporting database."

  field :id, !types.Int, hash_key: "id"
  field :name, !types.String, hash_key: "name"
  field :scope, !Enums::TraitScope, hash_key: "scope"

  field :value, !types.String, hash_key: "lastValue"

end
