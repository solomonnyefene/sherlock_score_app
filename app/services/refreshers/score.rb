module Refreshers
  class Score
    def self.refresh(score)
      return unless score

      ReportingDB::Connection.for_product(score.product) do |db|
        db.transaction { new(score, db).refresh }
      end
    end

    def initialize(score, db)
      @score = score
      @db = db
    end

    def refresh
      @score.transaction do
        cache_event_weights

        @db.refresh!(@score.id, lookback: @score.lookback)
      end
    end

    private

    def cache_event_weights
      @db.query('DELETE FROM event_weights WHERE profile_id = ?', @score.id)

      event_weights = @score.event_ids_and_weights(@db)

      return unless event_weights.present?

      placeholders = Array.new(event_weights.length) { '(?,?,?)' }.join(', ')
      values = event_weights.flat_map { |e| [e[:id], e[:weight], @score.id] }

      @db.query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders}", *values)
    end
  end
end
