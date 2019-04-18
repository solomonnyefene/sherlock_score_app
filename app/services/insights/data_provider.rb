module Insights
  class DataProvider
    def initialize(score)
      @score = score
      @product = score.product
    end
  end
end
