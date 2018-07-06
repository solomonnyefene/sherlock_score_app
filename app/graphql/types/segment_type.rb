Types::SegmentType = GraphQL::ObjectType.define do
  name "Segment"

  field :id, !types.Int
  field :name, !types.String
  field :kind, !types.String
  field :filter_definition, !Types::JSONType
  field :active_subject_count do
    type !types.Int
    resolve -> (segment, args, ctx) {
      filter_tree = ctx[:filter_trees][segment.id]
      raise GraphQL::ExecutionError, "Missing filter tree for segment." unless filter_tree

      subjects = ctx[:db].subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        ctx[:db].summarize_custom_user_segment(
          profile_id: ctx[:score].id,
          users: subjects,
          lookback: ctx[:score].lookback
        )["count"]
      else
        ctx[:db].summarize_custom_account_segment(
          accounts: subjects,
          lookback: ctx[:score].lookback
        )["count"]
      end
    }
  end
  field :active_subjects do
    type !types[!Interfaces::Subject]
    resolve -> (segment, args, ctx) {
      filter_tree = ctx[:filter_trees][segment.id]
      raise GraphQL::ExecutionError, "Missing filter tree for segment." unless filter_tree

      subjects = ctx[:db].subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        ctx[:db].find_custom_user_segment(
          users: subjects,
          lookback: ctx[:score].lookback
        )
      else
        ctx[:db].find_custom_account_segment(
          profile_id: ctx[:score].id,
          accounts: subjects,
          lookback: ctx[:score].lookback
        )
      end
    }
  end
  field :summary do
    type !Types::SegmentSummaryType
    resolve -> (segment, args, ctx) {
      filter_tree = ctx[:filter_trees][segment.id]
      raise GraphQL::ExecutionError, "Missing filter tree for segment." unless filter_tree

      subjects = ctx[:db].subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        ctx[:db].summarize_custom_user_segment(
          profile_id: ctx[:score].id,
          users: subjects,
          lookback: ctx[:score].lookback
        )
      else
        ctx[:db].summarize_custom_account_segment(
          accounts: subjects,
          lookback: ctx[:score].lookback
        )
      end
    }
  end
end
