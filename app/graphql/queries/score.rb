Queries::Score = GraphQL::ObjectType.define do
  name "Score"
  description "Queries for score profile metadata in the application database and calculated data in the reporting database."

  field :score do
    type Types::ScoreType

    argument :id, !types.Int

    score by_arg: :id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (query, args, ctx) { ctx[:score] }
  end
end
