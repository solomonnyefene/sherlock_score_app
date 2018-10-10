Types::Segment = GraphQL::ObjectType.define do
  name "Segment"

  field :id, !types.Int
  field :name, !types.String
  field :kind, !types.String
  field :scope, !types.String
  field :filter_definition, !Types::JSONType
  field :active_subject_count do
    type !types.Int
    resolve -> (segment, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.segment_subject_summary(
        scope: segment.config[:scope],
        segment_id: segment.id,
        profile_id: score.id,
        lookback: score.lookback
      )["count"]
    }
  end
  field :active_subjects do
    type !Types::SubjectList

    argument :first, types.Int, default_value: 50
    argument :after, types.Int, default_value: 0
    argument :order, Enums::Order, default_value: "DESC"
    argument :by, types.String, default_value: "score"

    resolve -> (segment, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      total = db.segment_subject_summary(
        scope: segment.scope,
        segment_id: segment.id,
        profile_id: score.id,
        lookback: score.lookback
      )["count"]

      results = db.segment_subjects(
        scope: segment.scope,
        segment_id: segment.id,
        profile_id: score.id,
        lookback: score.lookback,
        display_trait: score.product.display_trait,
        trait_scope: score.product.display_trait_scope,
        limit: args.first,
        offset: args.after,
        by: args.by,
        order: args.order
      )

      {
        total: total,
        first: args.first,
        after: args.after,
        order: args.order,
        by: args.by,
        results: results
      }
    }
  end
  field :summary do
    type !Types::SegmentSummaryType
    resolve -> (segment, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.segment_subject_summary(
        scope: segment.scope,
        segment_id: segment.id,
        profile_id: score.id,
        lookback: score.lookback
      )
    }
  end
end
