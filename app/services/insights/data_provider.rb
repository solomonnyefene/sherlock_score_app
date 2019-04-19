module Insights
  class DataProvider
    def initialize(score)
      @score = score
      @product = score.product
      @timezone = ActiveSupport::TimeZone.new(@product.timezone)
      @now = @timezone.now
    end

    def lookback
      @score.lookback
    end

    concerning :Events do
      def events
        @events ||= @product.query do |query|
          query.events(
            profile_id: @score.id,
            include: {
              id: true,
              name: true,
              weight: true
            }
          ).each_with_object({}) do |row, acc|
            acc[row['id']] = {
              name: row['name'],
              weight: row['weight'].to_i
            }
          end
        end
      end

      def scored_events
        @scored_events ||= events
                             .map { |id, e| {id: id, **e} }
                             .select { |e| e[:weight].positive? }
                             .sort_by { |e| -e[:weight] }
      end

      def scored_event_ids
        scored_events.map { |e| e[:id] }
      end
    end

    concerning :DataPrep do
      def parse_id_list(list)
        list&.split(',').to_a.map(&:to_i)
      end
    end

    concerning :Debugging do
      def debug
        debug_method(:events)
        debug_method(:scored_events)
      end

      protected

      def debug_block(name, &_block)
        puts "#{name}:"
        pp yield
        puts
      end

      def debug_method(name)
        debug_block("data_provider.#{name}", &method(name))
      end
    end
  end
end
