Types::MutationType = GraphQL::ObjectType.define do
  name "Mutation"

  field :createScore, Types::ScoreType do

    argument :product_id, !types.Int
    argument :score, !Types::ScoreInput


    resolve -> (obj, args, ctx) {
      updates = args.score
      score = Score.new(
        product_id: args[:product_id],
        lookback: updates.lookback,
        name: updates.name,
        filter: updates.filter,
        status: :enqueued
      )

      begin
        score.save!
        product = score.product
        db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
        ctx[:db] = db
        db.refresh!(score.id, event_weights: updates.event_weights.map { |ew| ew.to_h.deep_symbolize_keys }, lookback: score.lookback)
      rescue => e
        raise GraphQL::ExecutionError, e.message
      end

      RefreshWorker.perform_async(score.id)
      score
    }
  end

  field :updateScore, Types::ScoreType do

    argument :id, types.Int
    argument :score, !Types::ScoreInput

    score by_arg: :id
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (obj, args, ctx) {
      score = ctx[:score]
      updates = args.score

      score.update!(
        name: updates.name,
        lookback: updates.lookback,
        filter: updates.filter,
        status: :enqueued
      )

      if updates.event_weights
        product = score.product
        db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
        ctx[:db] = db
        db.refresh!(score.id, event_weights: updates.event_weights.map { |ew| ew.to_h.deep_symbolize_keys }, lookback: score.lookback)
      end

      RefreshWorker.perform_async(score.id)
      score
    }
  end
end
