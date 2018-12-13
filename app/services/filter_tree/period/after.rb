module FilterTree
  module Period
    class After < Base
      validates :date, iso8601: true, unless: :rolling?
      validates :date, duration: true, if: :rolling?

      def start_date
        Time.use_zone(timezone) do
          rolling? ? relative_date : Time.zone.parse(date)
        end
      end

      def end_date
        Time.use_zone(timezone) { Time.current }
      end

      def to_timestamp_sql
        ">= #{start_date.to_i * 1000}"
      end
    end
  end
end
