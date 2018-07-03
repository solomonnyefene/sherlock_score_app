Types::LookbackEnum = GraphQL::EnumType.define do
  name "LookbackEnum"

  value "ONE_DAY", value: 1
  value "SEVEN_DAYS", value: 7
  value "THIRTY_DAYS", value: 30
end
