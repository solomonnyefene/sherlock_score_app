Types::EventWeightInput = GraphQL::InputObjectType.define do
  name "EventWeightInput"

  argument :id, !types.Int
  argument :weight, !types.Int
end
