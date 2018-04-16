module FilterTree
  module Period
    class After < Base
      validates :date, iso8601: true, unless: :rolling?
      validates :date, duration: true, if: :rolling?

      def start_date
        Time.use_zone(timezone) do
          return relative_date if rolling?

          no_timestamp?(date) ? Time.zone.parse(date) + 1.day : Time.zone.parse(date)
        end
      end

      def end_date
        Time.use_zone(timezone) { Time.current }
      end
    end
  end
end
