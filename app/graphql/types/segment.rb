Types::Segment = GraphQL::ObjectType.define do
  name "Segment"

  field :id, !types.Int
  field :name, !types.String
  field :kind, !types.String
  field :filter_definition, !Types::JSONType
  field :active_subject_count do
    type !types.Int
    resolve -> (segment, args, ctx) {
      db, score, filter_trees = ctx[:db], ctx[:score], ctx[:filter_trees]

      filter_tree = filter_trees[segment.id]
      raise GraphQL::ExecutionError, "Missing filter tree for segment ##{segment.id}." unless filter_tree

      subjects = db.subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        db.summarize_custom_user_segment(
          profile_id: score.id,
          users: subjects,
          lookback: score.lookback
        )["count"]
      else
        db.summarize_custom_account_segment(
          accounts: subjects,
          lookback: score.lookback
        )["count"]
      end
    }
  end
  field :active_subjects do
    type !Types::SubjectList

    argument :first, types.Int, default_value: 50
    argument :after, types.Int, default_value: 0
    argument :order, Enums::Order, default_value: "DESC"
    argument :by, types.String, default_value: "score"

    resolve -> (segment, args, ctx) {
      db, score, filter_trees = ctx[:db], ctx[:score], ctx[:filter_trees]

      filter_tree = filter_trees[segment.id]
      raise GraphQL::ExecutionError, "Missing filter tree for segment ##{segment.id}." unless filter_tree

      subjects = db.subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        total = db.summarize_custom_user_segment(
          profile_id: score.id,
          users: subjects,
          lookback: score.lookback
        )["count"]
        results = db.find_custom_user_segment(
          profile_id: score.id,
          users: subjects,
          lookback: score.lookback,
          limit: args.first,
          offset: args.after,
          by: args.by,
          order: args.order
        )
      else
        total = db.summarize_custom_account_segment(
          accounts: subjects,
          lookback: score.lookback
        )["count"]
        results = db.find_custom_account_segment(
          profile_id: score.id,
          accounts: subjects,
          lookback: score.lookback,
          limit: args.first,
          offset: args.after,
          by: args.by,
          order: args.order
        )
      end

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
      db, score, filter_trees = ctx[:db], ctx[:score], ctx[:filter_trees]

      filter_tree = filter_trees[segment.id]
      raise GraphQL::ExecutionError, "Missing filter tree for segment ##{segment.id}." unless filter_tree

      subjects = db.subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        db.summarize_custom_user_segment(
          profile_id: score.id,
          users: subjects,
          lookback: score.lookback
        )
      else
        db.summarize_custom_account_segment(
          accounts: subjects,
          lookback: score.lookback
        )
      end
    }
  end
end
