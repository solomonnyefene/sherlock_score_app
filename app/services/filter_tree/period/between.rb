module FilterTree
  module Period
    class Between < Base
      validates :start_of_interval, iso8601: true, unless: :rolling_start?
      validates :end_of_interval, iso8601: true, unless: :rolling_end?
      validates :start_of_interval, duration: true, if: :rolling_start?
      validates :end_of_interval, duration: true, if: :rolling_end?
      validate :start_precedes_end

      DURATION = /\A-?P/

      def start_date
        rolling_start? ? rolling_start_date + 1.day : static_start_date
      end

      def end_date
        rolling_end? ? rolling_end_date + 1.day : static_end_date
      end

      private

      def interval
        date.to_s.split('/')
      end

      def start_of_interval
        interval.first
      end

      def end_of_interval
        interval.last
      end

      def rolling_start?
        iso_duration?(start_of_interval)
      end

      def rolling_end?
        iso_duration?(end_of_interval)
      end

      def iso_duration?(possible_duration)
        ISO8601::Duration.new(possible_duration.to_s).present?
      rescue ISO8601::Errors::UnknownPattern
        false
      end

      def static_start_date
        Time.use_zone(timezone) do
          Time.zone.parse(start_of_interval)
        end
      end

      def static_end_date
        Time.use_zone(timezone) do
          if no_timestamp?(end_of_interval)
            Time.zone.parse(end_of_interval).end_of_day
          else
            Time.zone.parse(end_of_interval)
          end
        end
      end

      def rolling_start_date
        Time.use_zone(timezone) do
          Time.current.advance(ISO8601::Duration.new(start_of_interval).atoms)
        end
      end

      def rolling_end_date
        Time.use_zone(timezone) do
          Time.current.advance(ISO8601::Duration.new(end_of_interval).atoms)
        end
      end

      def start_precedes_end
        if start_date && end_date && start_date >= end_date
          errors.add(:date, 'interval start does not precede end')
        end
      end
    end
  end
end
