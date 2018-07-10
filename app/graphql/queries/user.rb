Queries::User = GraphQL::ObjectType.define do
  name "UserQueries"
  description "Queries for users from the reporting database."

  # users(score_id: 1) {
  #   totalCount
  #   first
  #   after
  #   ... see graphql/interfaces/list.rb for other fields
  #   results {
  #     id
  #     email
  #     ... see graphql/types/user.rb for other fields
  #   }
  # }
  field :users do
    type !Types::UserList

    argument :score_id, !types.Int
    argument :first, types.Int, default_value: 50
    argument :after, types.Int, default_value: 0
    argument :order, Enums::Order, default_value: "DESC"
    argument :by, types.String, default_value: "score"

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (query, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      puts args.to_h
      {
        total: db.count_active_users(score.id, lookback: score.lookback),
        first: args.first,
        after: args.after,
        order: args.order,
        by: args.by,
        results: db.active_users(
          score.id,
          lookback: score.lookback,
          limit: args.first,
          offset: args.after,
          by: args.by,
          order: args.order
        )
      }
    }
  end

  # user(id: 415, score_id: 1) {
  #   id
  #   email
  #   ... see graphql/types/user.rb for other fields
  # }
  field :user do
    type !Types::User

    argument :id, !types.Int
    argument :score_id, !types.Int

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (query, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      db.active_user(score.id, args.id, lookback: score.lookback)
    }
  end
end
