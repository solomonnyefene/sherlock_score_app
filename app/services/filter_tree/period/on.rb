module FilterTree
  module Period
    class On < Base
      validates :date, iso8601: true, unless: :rolling?
      validates :date, duration: true, if: :rolling?
      validate :timestamp_omitted, unless: :rolling?

      def start_date
        Time.use_zone(timezone) do
          rolling? ? relative_date - 1.day : Time.zone.parse(date)
        end
      end

      def end_date
        start_date + 1.day - 1.second
      end

      private

      def timestamp_omitted
        errors.add(:date, 'may not include time') if date.to_s.include?('T')
      end
    end
  end
end
