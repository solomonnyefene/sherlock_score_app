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
    end
  end
end
