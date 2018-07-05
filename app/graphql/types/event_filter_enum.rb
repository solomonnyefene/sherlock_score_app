Types::EventFilterEnum = GraphQL::EnumType.define do
  name "EventFilterEnum"

  value "SCORED"
  value "NONSCORED"
  value "ALL"
end
