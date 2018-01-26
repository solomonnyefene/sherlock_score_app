module ReportingDB
  # Methods in the Writes module pertain to updating the reporting database,
  # and so the methods here are grouped by domain primarily for organizational
  # purposes rather than with an eye toward re-use or toward defining some
  # interface.  They also rely on the methods defined in ReportingDB::Connection:
  # #query/2, #execute/2, #escape/1, #transaction/1
  module Writes
    # NOTE: This method will *WRITE* to the reporting database!
    # Updates all tables and views after a change to the weighted events
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.refresh!(
    #     event_weights: Score.last.event_weights,
    #     quantile: 0.90
    #   )
    # => true
    # ```
    def refresh!(event_weights: [], quantile: 0.90)
      return false unless event_weights.present?

      placeholders = ('(?, ?), ' * event_weights.length).chomp(', ')
      values = event_weights.flat_map do |event_weight|
        [event_weight[:filter][:event], event_weight[:weight]]
      end

      transaction do
        query('TRUNCATE TABLE event_weights;')
        query("INSERT INTO event_weights VALUES #{placeholders};", *values)
        query('CALL refresh_score_model(?);', quantile)
      end
    end
  end
end
