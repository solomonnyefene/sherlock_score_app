Types::UserList = GraphQL::ObjectType.define do
  name "UserList"
  description "A paginatable, sortable list of users in the reporting database."

  implements Interfaces::List, inherit: true

  field :results, !types[!Types::User], hash_key: :results
end
