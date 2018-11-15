Queries::Trait = GraphQL::ObjectType.define do
  name "TraitQueries"
  description "Queries for traits in the reporting database."


  # This is a special field. It's used when creating/editing a score
  # and doesn't require a `score_id` argument - compared to the other
  # fields, which do need that argument. We don't take a `score_id`
  # because an account starts off with no score profile, but still
  # needs a way to pull all events to build one.
  field :all_traits do
    description "The ids and names of all traits for a given product."
    type !types[Types::Trait]

    argument :product_id, types.Int

    resolve -> (query, args, ctx) {
      product = Product.find(args[:product_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Product." unless product

      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
      events = db.traits()
      db.close

      events
    }
  end
end
