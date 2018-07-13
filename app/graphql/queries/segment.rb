Queries::Segment = GraphQL::ObjectType.define do
  name "SegmentQueries"
  description "Queries for segments defined in application database."

  field :segment do
    type !Types::Segment

    argument :id, !types.Int
    argument :score_id, !types.Int

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (query, args, ctx) {
      segment = Segment.find(args[:id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Segment." unless segment

      segment
    }
  end

  field :segments do
    type !types[!Types::Segment]

    argument :score_id, !types.Int

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (query, args, ctx) {
      Segment.where(product_id: ctx[:score].product_id, score_id: args.score_id).all
    }
  end
end
