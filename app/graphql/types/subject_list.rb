Types::SubjectList = GraphQL::ObjectType.define do
  name "SubjectList"
  description "A paginatable, sortable list of users or accounts in the reporting database."

  implements Interfaces::List, inherit: true

  field :results, !types[!Interfaces::Subject], hash_key: :results
end
