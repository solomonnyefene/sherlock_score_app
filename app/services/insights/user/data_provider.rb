module Insights
  module User
    class DataProvider < Insights::DataProvider
      CALCULATIONS = %i[
        id
        tracking_id
        display_name
        active
        score
        score_yesterday
        score_last_period
        score_change
        score_trend_slope_7d
        score_trend_slope_30d
        score_trend_intercept_7d
        score_trend_intercept_30d
        first_seen
        last_seen
        group_id
        group_name
        overall_scored_events
        overall_scored_event_ids
        recently_scored_events
        recently_scored_event_ids
        adoption_rate_overall
        adoption_rate_recent
        blacklisted
      ].freeze

      CALCULATIONS_OVER_TIME = %i[
        days_ago
        raw_score
        score
        active
      ].freeze

      def initialize(score, user_id)
        super(score)

        @user_id = user_id
      end

      concerning :DerivedData do
        def exists?
          !calculations[:id].nil?
        end

        def blacklisted?
          calculations[:blacklisted] == 1
        end

        concerning :AdoptionRate do
          def done_scored_events?
            overall_scored_events > 0
          end

          def done_scored_events_recently?
            recently_scored_events > 0
          end

          def scored_events_never_adopted
            scored_event_ids - overall_scored_event_ids
          end

          def scored_events_adopted_but_not_done_recently
            overall_scored_event_ids - recently_scored_event_ids
          end

          def adoption_rate_has_dropped?
            recently_scored_events < overall_scored_events
          end
        end
      end

      concerning :RawData do
        CALCULATIONS.each do |key|
          define_method(key) { calculations[key] }
        end

        CALCULATIONS_OVER_TIME.each do |key|
          define_method("#{key}_over_time") do
            calculations_over_time.map { |row| row.slice(:date, key) }
          end
        end

        private

          def calculations_over_time
            @calculations_over_time ||= @product.query do |query|
              query.users_over_time(
                profile_id: @score.id,
                user_id: @user_id,
                include: CALCULATIONS_OVER_TIME.map { |key| [key, true] }.to_h
              ).map(&:symbolize_keys).map do |row|
                row[:date] = @now.to_date - row.delete(:days_ago)
                row
              end
            end
          end

          def calculations
            @calculations ||= @product.query do |query|
              result = query.users(
                profile_id: @score.id,
                user_id: @user_id,
                respect_blacklist: false,
                adoption_lookback: @score.lookback,
                include: CALCULATIONS.map { |key| [key, true] }.to_h,
              ).first&.symbolize_keys || {}

              result[:overall_scored_event_ids] = parse_id_list(result[:overall_scored_event_ids])
              result[:recently_scored_event_ids] = parse_id_list(result[:recently_scored_event_ids])

              result
            end
          end
      end

      concerning :Debugging do
        def debug
          super

          debug_method(:score_over_time)
          debug_method(:calculations)
        end
      end
    end
  end
end
