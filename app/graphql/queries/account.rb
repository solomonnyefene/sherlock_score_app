Queries::Account = GraphQL::ObjectType.define do
  name "AccountQueries"
  description "Queries for accounts from the reporting database."

  # accounts(score_id: 1) {
  #   totalCount
  #   first
  #   after
  #   ... see graphql/interfaces/list.rb for other fields
  #   results {
  #     id
  #     name
  #     ... see graphql/types/account.rb for other fields
  #   }
  # }
  field :accounts do
    type !Types::AccountList

    argument :score_id, !types.Int
    argument :first, types.Int, default_value: 50
    argument :after, types.Int, default_value: 0
    argument :order, Enums::Order, default_value: "DESC"
    argument :by, types.String, default_value: "score"

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) {
      score, current_ability = ctx[:score], ctx[:current_ability]

      # Groups are limited to trial or active >Watson plans.
      current_ability.can?(:read, ctx[:score]) &&
      score.product.account.subscription.in_good_standing? &&
      !score.product.account.subscription.watson?
    }

    resolve -> (query, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      {
        total: db.count_groups(score.id),
        first: args.first,
        after: args.after,
        order: args.order,
        by: args.by,
        results: db.groups(
          profile_id: score.id,
          display_trait: score.product.account_display_name_mapping || 'name' || 'account name' || 'tracking_id',
          trait_scope: score.product.account_id_mapping === 'group id' ? 'group' : 'user',
          lookback: score.lookback,
          limit: args.first,
          offset: args.after,
          by: args.by,
          order: args.order
        )
      }
    }
  end

  # account(id: 21, score_id: 1) {
  #   id
  #   name
  #   ... see graphql/types/account.rb for other fields
  # }
  field :account do
    type !Types::Account

    argument :id, !types.Int
    argument :score_id, !types.Int

    score by_arg: :score_id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) {
      score, current_ability = ctx[:score], ctx[:current_ability]

      # Groups are limited to trial or active >Watson plans.
      current_ability.can?(:read, ctx[:score]) &&
      score.product.account.subscription.in_good_standing? &&
      !score.product.account.subscription.watson?
    }

    resolve -> (query, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      db.score_trend_for_group(args.id, score.id, lookback: score.lookback)
    }
  end
end
