Types::ScoreInput = GraphQL::InputObjectType.define do
  name "ScoreInput"

  argument :name, types.String
  argument :lookback, Types::LookbackEnum
  argument :event_weights, types[!Types::EventWeightInput]
  argument :filter, Types::JSONType
end
