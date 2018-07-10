Queries::Root = GraphQL::ObjectType.define do
  name "RootQuery"
  description "The root query."

  fields Util::FieldCombiner.combine([
    Queries::App,
    Queries::Score,
    Queries::Event,
    Queries::Trait,
    Queries::Account,
    Queries::User,
    Queries::Segment
  ])
end
