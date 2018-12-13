module FilterTree
  module Period
    class On < Base
      validates :date, iso8601: true, unless: :rolling?
      validates :date, duration: true, if: :rolling?
      validate :timestamp_omitted, unless: :rolling?

      def start_date
        Time.use_zone(timezone) do
          timestamp = rolling? ? relative_date : Time.zone.parse(date)
          timestamp.beginning_of_day
        end
      end

      def end_date
        start_date.end_of_day
      end

      private

      def timestamp_omitted
        errors.add(:date, 'may not include time') if date.to_s.include?('T')
      end
    end
  end
end
