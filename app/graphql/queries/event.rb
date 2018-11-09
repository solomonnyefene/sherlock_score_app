Queries::Event = GraphQL::ObjectType.define do
  name "EventQueries"
  description "Queries for events in the reporting database."


  # This is a special field. It's used when creating/editing a score
  # and doesn't require a `score_id` argument - compared to the other
  # fields, which do need that argument. We don't take a `score_id`
  # because an account starts off with no score profile, but still
  # needs a way to pull all events to build one.
  field :all_events do
    description "The ids and names of all events for a given product."
    type !types[Types::Event]

    argument :product_id, types.Int

    resolve -> (query, args, ctx) {
      product = Product.find(args[:product_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Product." unless product

      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
      events = db.events()
      db.close

      events
    }
  end

  field :event do
    type !Types::Event

    argument :id, !types.Int
    argument :score_id, !types.Int
    argument :lookback, types.Int # Lookback for event counts (not scores!)

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (query, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.find_event(
        args.id,
        profile_id: score.id,
        score_lookback: score.lookback,
        event_lookback: args.lookback || score.lookback
      )
    }
  end

  field :events do
    type !Types::EventList

    argument :score_id, !types.Int
    argument :filter, Enums::EventsFilter, default_value: "SCORED"
    argument :lookback, types.Int # Lookback for event counts (not scores!)
    argument :first, types.Int, default_value: 50
    argument :after, types.Int, default_value: 0
    argument :by, types.String, default_value: "active_users"
    argument :order, Enums::Order, default_value: "DESC"

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (score, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      results = db.events_by_type(
        args.filter.downcase,
        profile_id: score.id,
        score_lookback: score.lookback,
        event_lookback: args.lookback || score.lookback,
        limit: args.first,
        offset: args.after,
        by: args.by,
        order: args.order
      )

      {
        total: results.length,
        first: args.first,
        after: args.after,
        order: args.order,
        by: args.by,
        results: results
      }
    }
  end
end
