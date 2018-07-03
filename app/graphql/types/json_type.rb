Types::JSONType = GraphQL::ScalarType.define do
  name "JSON"

  coerce_input -> (x, ctx) { JSON.parse(x,) }
  coerce_result -> (x, ctx) { JSON.dump(x) }
end
