Types::ProductType = GraphQL::ObjectType.define do
  name "Product"

  field :id, !types.Int
  field :account_id, !types.Int
  field :km_product_id, !types.Int
  field :km_key, types.String
  field :timezone, !types.String
  field :name, types.String
  field :account_id_mapping, types.String
  field :account_display_name_mapping, types.String

  field :scores, !types[!Types::ScoreType]
end
