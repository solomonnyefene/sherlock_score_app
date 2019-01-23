module Refreshers
  class Score
    # Maximum lookback in days. Note that this value cannot be increased without changes to the pipeline
    MAX_LOOKBACK = 90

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

        roll_off_historical_counts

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

    def roll_off_historical_counts
      # FIXME: also roll off counts for user_event_counts_by_{week,month,year}
      @db.query('DELETE FROM user_event_counts_by_day WHERE days_since_epoch < ?', @db.today - MAX_LOOKBACK)
    end
  end
end
