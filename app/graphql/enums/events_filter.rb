Enums::EventsFilter = GraphQL::EnumType.define do
  name "EventsFilter"

  value "SCORED"
  value "NONSCORED"
  value "ALL"
end
