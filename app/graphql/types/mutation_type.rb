Types::MutationType = GraphQL::ObjectType.define do
  name "Mutation"

  field :createScore, Types::ScoreType do
    argument :product_id, !types.Int
    argument :score, !Types::ScoreInput
    resolve -> (obj, args, ctx) {
      updates = args[:score]
      score = Score.new(product_id: args[:product_id], lookback: updates.lookback, name: updates.name, filter: updates.filter)

      begin
        score.save!
        db = ReportingDB::Connection.new(score.product.reporting_database)
        db.refresh!(score.id, event_weights: updates.event_weights.map { |ew| ew.to_h.deep_symbolize_keys })
        db.close
      rescue => e
        raise GraphQL::ExecutionError, e.message
      end

      score
    }
  end

  field :updateScore, Types::ScoreType do
    argument :id, types.Int
    argument :score, !Types::ScoreInput
    resolve -> (obj, args, ctx) {
      updates = args[:score]
      score = Score.find(args[:id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score" unless score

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
        db.refresh!(score.id, event_weights: updates.event_weights.map { |ew| ew.to_h.deep_symbolize_keys })
        db.close
      end

      score
    }
  end
end
