Types::SegmentType = GraphQL::ObjectType.define do
  name "Segment"

  field :id, !types.Int
  field :name, !types.String
  field :kind, !types.String
end
