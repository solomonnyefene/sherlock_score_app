module FilterTree
  module Period
    class Preset < Base
      include DateRangeHelpers

      def to_h
        {
          type: type,
          preset: preset
        }.compact.with_indifferent_access
      end

      def start_date
        interval&.first
      end

      def end_date
        interval&.last
      end

      def last_x_days_value
        preset.to_s.match(LAST_X_DAYS)[1].to_i
      end

      def include_today?
        preset.to_s.ends_with?('_including_today')
      end

      def to_sql
        case preset_id
        when 'any_time'
          'IS NOT NULL'
        when 'today'
          '= 0'
        when 'yesterday'
          '= 1'
        else
          super
        end
      end

      def to_timestamp_sql
        return 'IS NOT NULL' if preset_id == 'any_time'

        super
      end

      private

      def interval
        @interval ||= if last_x_days?
                        last_n_days(last_x_days_value, timezone, include_today: include_today?)
                      elsif score_lookback?
                        last_n_days(score.lookback, timezone, include_today: true)
                      else
                        date_range_for(preset_id, timezone)
                      end
      end

      def score
        @score ||= Score.find_by(id: score_id)
      end

      def preset_id
        preset == 'ever' ? 'any_time' : preset
      end
    end
  end
end
