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
        recently_scored_events
        adoption_rate_overall
        adoption_rate_recent
        blacklisted
      ].freeze

      CALCULATIONS_OVER_TIME = %i[
        id
        days_since_epoch
        raw_score
        score
        active
      ].freeze

      def initialize(score, user_id)
        super(score)

        @user_id = user_id
      end

      CALCULATIONS.each do |key|
        define_method(key) { calculations[key] }
      end

      def exists?
        !calculations[:id].nil?
      end

      def blacklisted?
        calculations[:blacklisted] == 1
      end

      def debug
        super

        debug_method(:calculations)
      end

      private

      def calculations_over_time
        @calculations_over_time ||= @product.query do |query|
          query.users_over_time(
            profile_id: @score.id,
            user_id: @user_id,
            include: CALCULATIONS_OVER_TIME.map { |key| [key, true] }.to_h
          ).map(&:symbolize_keys)
        end
      end

      def calculations
        @calculations ||= @product.query do |query|
          query.users(
            profile_id: @score.id,
            user_id: @user_id,
            respect_blacklist: false,
            adoption_lookback: @score.lookback,
            include: CALCULATIONS.map { |key| [key, true] }.to_h,
          ).first&.symbolize_keys || {}
        end
      end
    end
  end
end
