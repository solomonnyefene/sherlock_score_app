module FilterTree
  module Period
    class Before < Base
      validates :date, iso8601: true, unless: :rolling?
      validates :date, duration: true, if: :rolling?

      def start_date
        Time.use_zone(timezone) { Time.zone.at(0) }
      end

      def end_date
        Time.use_zone(timezone) do
          return relative_date if rolling?

          timestamp = Time.zone.parse(date)

          no_timestamp?(date) ? timestamp.end_of_day : timestamp
        end
      end

      def to_sql
        days_ago = Time.use_zone(timezone) { (Time.current.to_date - end_date.to_date).to_i }

        ">= #{days_ago}"
      end

      def to_timestamp_sql
        "< #{(end_date + 1.second).to_i * 1000}"
      end
    end
  end
end
