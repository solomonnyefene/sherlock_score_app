Types::EventList = GraphQL::ObjectType.define do
  name "EventList"
  description "A paginatable, sortable list of events in the reporting database."

  implements Interfaces::List, inherit: true

  field :results, !types[!Types::Event], hash_key: :results
end
