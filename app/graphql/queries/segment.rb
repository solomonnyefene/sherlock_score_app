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

      # Create and validate the filter tree.
      filter_tree = FilterTree::Filter.from_type(
        db: ctx[:db],
        timezone: ctx[:score].product.timezone,
        **segment.config
      )

      raise GraphQL::ExecutionError, 'Segment has invalid filter tree.' unless filter_tree.valid?

      # Set the filter_tree in context so it can be accessed by `ctx[:filter_trees][$segment_id]`
      # We use a map of filter trees in the case of multiple segments.
      ctx[:filter_trees] = Hash[segment.id, filter_tree]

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
      segments = Segment.where(product_id: ctx[:score].product_id, score_id: args.score_id).all
      segment_ids = segments.map(&:id)

      # Build the filter trees for all segments. See the `segment` field.
      ctx[:filter_trees] = segment_ids.zip(segments).to_h
      ctx[:filter_trees].each do |id, segment|
        filter_tree = FilterTree::Filter.from_type(
          db: ctx[:db],
          timezone: ctx[:score].product.timezone,
          **segment.config
        )
        raise GraphQL::ExecutionError, 'Segment has invalid filter tree.' unless filter_tree.valid?
        ctx[:filter_trees][id] = filter_tree
      end

      segments
    }
  end
end
