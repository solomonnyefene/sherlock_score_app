Types::MutationType = GraphQL::ObjectType.define do
  name "Mutation"

  field :createScore, Types::ScoreType do

    argument :product_id, !types.Int
    argument :score, !Types::ScoreInput


    resolve -> (obj, args, ctx) {
      updates = args.score
      score = Score.new(product_id: args[:product_id], lookback: updates.lookback, name: updates.name, filter: updates.filter)

      begin
        score.save!
        db = ReportingDB::Connection.new(score.product.reporting_database)
        ctx[:db] = db
        db.refresh!(score.id, event_weights: updates.event_weights.map { |ew| ew.to_h.deep_symbolize_keys })
      rescue => e
        raise GraphQL::ExecutionError, e.message
      end

      ScoreFilterWorker.perform_async(score.id)
      SegmentRunnerWorker.perform_async(score.product_id, score.id)
      score
    }
  end

  field :updateScore, Types::ScoreType do

    argument :id, types.Int
    argument :score, !Types::ScoreInput

    score by_arg: :id
    reporting_db -> (_, args, ctx) { ctx[:score].product.reporting_database }
    guard ->(score, args, ctx) { ctx[:current_ability].can?(:read, ctx[:score]) }

    resolve -> (obj, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      updates = args.score

      if updates.name
        score.update!({ name: updates.name })
      end
      if updates.lookback
        score.update!({ lookback: updates.lookback })
      end
      if updates.filter
        score.update!({ filter: updates.filter })
      end
      if updates.event_weights
        db = ReportingDB::Connection.new(score.product.reporting_database)
        ctx[:db] = db
        db.refresh!(score.id, event_weights: updates.event_weights.map { |ew| ew.to_h.deep_symbolize_keys })
      end

      ScoreFilterWorker.perform_async(score.id)
      SegmentRunnerWorker.perform_async(score.product_id, score.id)
      score
    }
  end
end
