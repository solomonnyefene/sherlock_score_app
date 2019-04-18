module Insights
  class DataProvider
    def initialize(score)
      @score = score
      @product = score.product
    end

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
