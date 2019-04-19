module Insights
  class Generator
    def initialize(data_provider)
      @data_provider = data_provider
    end

    def generate
      raise NotImplementedError
    end

    protected

    def percentage(input)
      "#{(input.to_f * 100).round(0)}%"
    end
  end
end
