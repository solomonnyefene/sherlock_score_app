Types::EventFilterEnum = GraphQL::EnumType.define do
  name "EventFilterEnum"

  value "SCORED"
  value "UNSCORED"
  value "ALL"
end
