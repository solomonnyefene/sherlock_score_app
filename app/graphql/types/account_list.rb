Types::AccountList = GraphQL::ObjectType.define do
  name "AccountList"
  description "A paginatable, sortable list of accounts in the reporting database."

  implements Interfaces::List, inherit: true

  field :results, !types[!Types::Account], hash_key: :results
end
