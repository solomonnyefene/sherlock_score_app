# The user score refresher is responsible for calculating and caching user scores,
# given event counts and weights.
#
# The scoring algorithm works by looking at event counts over some lookback period. Counts
# in the period are multiplied by the customer's chosen event weights and summed to get a raw
# score for each user.
#
# The raw score then undergoes:
# - censoring, to reduce the impact of outliers
# - normalization, so that scores take on a value between 0 and 1
#
# Scores are multiplied by 100 before being displayed to the customer. For example, a cached
# score of 0.75 is displayed as 75.
#
# User scores, along with other expensive calculations, are cached in `user_calculations`, and
# over-time calculations are cached in `user_calculations_over_time`.
#
# The refresher is also partially responsible for keeping only a certain amount of history in
# the reporting tables for performance reasons. The pipeline (github.com/sherlockscore/pipeline)
# only publishes counts for a certain amount of buckets relative to today (according to a
# configurable lookback), and this refresher is responsible for rolling off those counts so
# that we only have ~lookback buckets at any one time. Again this is for performance reasons.
# The queries (in particular, the over-time queries, which feature read amplification) are
# affected by the size of the user_event_counts_by_day table, and a lookback is one way of
# capping its size.
#
module Refreshers
  class UserScore < Refreshers::Score
    def refresh
      cache_event_weights
      roll_off_historical_counts
      super
    end

    def scope
      "user"
    end

    private

      def cache_event_weights
        @connection.query("DELETE FROM event_weights WHERE profile_id = ?", @score.id)

        return unless @score.event_weights.present?

        placeholders = Array.new(@score.event_weights.length) { "(?,?,?)" }.join(", ")
        event_weights = @score.event_weights
        event_names = event_weights.map { |en| en.dig(:filter, :event) }
        weights_str = "("
        w_length = event_names.length
        event_names.each_with_index { |en, ind| weights_str += ActiveRecord::Base.connection.quote(en)
                                                weights_str += "," if ind != w_length - 1
      }
        weights_str += ")"
        weights = @connection.query("select name, id from events where name in #{weights_str}")
        weight_hash = weights.to_h { |wh| [wh["name"], wh["id"]] }
        values = event_weights.map { |fl| [fl.dig(:filter, :event), fl.dig(:weight)] }.map do |name, weight|
          weight_id = weight_hash[name]
          raise "No reporting DB event named '#{name}'" unless weight_id
          [weight_id, weight, @score.id]
        end
        values = values.flat_map { |v| v }
        @connection.query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders}", *values)
      end

      def roll_off_historical_counts
        # FIXME: also roll off counts for user_event_counts_by_{week,month,year}?
        @connection.query("DELETE FROM user_event_counts_by_day WHERE days_since_epoch < ?", today - MAX_LOOKBACK)
      end
  end
end
