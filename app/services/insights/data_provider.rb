module Insights
  class DataProvider
    def initialize(score)
      @score = score
      @product = score.product
    end

    def event_names
      @event_names ||= all_events.map { |row| [row[:id], row[:name]] }.to_h
    end

    def event_weights
      @event_weights ||= all_events
                           .select { |row| row[:weight].positive? }
                           .map { |row| [row[:id], row[:weight].to_i] }.to_h
    end

    private

    def all_events
      @all_events ||= @product.query do |query|
        query.events(
          profile_id: @score.id,
          include: {
            id: true,
            name: true,
            weight: true
          }
        ).map(&:symbolize_keys)
      end
    end
  end
end
