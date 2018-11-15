Types::Product = GraphQL::ObjectType.define do
  name "Product"
  description "A product from the application database."

  field :id, !types.Int
  field :account_id, !types.Int
  field :km_product_id, !types.Int
  field :km_key, types.String
  field :timezone, !types.String
  field :name, types.String
  field :account_id_mapping, types.String
  field :account_display_name_mapping, types.String

  field :scores do
    type !types[!Types::ScoreType]
    resolve -> (product, args, ctx) {
      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
      ctx[:db] = db

      product.scores
    }
  end
end
