module Refreshers
  class ScoreCache
    def self.refresh(score)
      return unless score

      ReportingDB::Connection.for_product(score.product) do |db|
        db.transaction { new(score, db).refresh }
      end
    end

    def initialize(score, db)
      @score = score
      @db = db
      @event_weights = score.event_ids_and_weights(db)
    end

    def refresh
      @score.transaction do
        # FIXME: move refresh logic into this class
        # FIXME: test me!
        @db.refresh!(@score.id, event_weights: @event_weights, lookback: @score.lookback)
      end
    end
  end
end
