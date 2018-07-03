Types::EventWeightInput = GraphQL::InputObjectType.define do
  name "EventWeightInput"

  argument :id, !types.Int
  argument :weight, !types.Float
end
