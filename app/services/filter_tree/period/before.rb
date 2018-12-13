module FilterTree
  module Period
    class Before < Base
      validates :date, iso8601: true, unless: :rolling?
      validates :date, duration: true, if: :rolling?

      def start_date
        Time.use_zone(timezone) { Time.zone.parse(FilterTree::Period::BEGINNING_OF_TIME) }
      end

      def end_date
        Time.use_zone(timezone) do
          rolling? ? relative_date : Time.zone.parse(date)
        end
      end

      def to_timestamp_sql
        "<= #{end_date.to_i * 1000}"
      end
    end
  end
end
