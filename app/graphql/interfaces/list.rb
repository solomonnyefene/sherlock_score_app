Interfaces::List = GraphQL::InterfaceType.define do
  name "List"
  description "A paginatable, sortable list of types - usually events, users, or accounts in the reporting database."

  field :total, !types.Int, hash_key: :total
  field :first, !types.Int, hash_key: :first # limit
  field :after, !types.Int, hash_key: :after # offset
  field :order, !Enums::Order, hash_key: :order
  field :by, !types.String, hash_key: :by
end
