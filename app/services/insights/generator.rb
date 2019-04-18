module Insights
  class Generator
    def initialize(data_provider)
      @data_provider = data_provider
    end

    def generate
      raise NotImplementedError
    end
  end
end
