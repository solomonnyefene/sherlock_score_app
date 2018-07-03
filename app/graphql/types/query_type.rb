Types::QueryType = GraphQL::ObjectType.define do
  name "Query"

  field :viewer do
    type Types::UserType
    resolve -> (obj, args, ctx) {
      ctx[:current_user]
    }
  end

  field :score do
    type Types::ScoreType
    argument :id, !types.Int
    resolve -> (obj, args, ctx) {
      score = Score.find(args[:id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score

      db = ReportingDB::Connection.new(score.product.reporting_database)
      ctx[:db] = db

      ctx[:score] = score
      score
    }
  end

  field :events do
    type !types[Types::EventType]
    argument :product_id, !types.Int
    resolve -> (obj, args, ctx) {
      product = Product.find(args[:product_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Product." unless product

      db = ReportingDB::Connection.new(product.reporting_database)
      events = db.events()
      db.close

      events
    }
  end
end
