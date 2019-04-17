module Insights
  class Generator
    def initialize(data_provider, subject=nil)
      @data_provider = data_provider
      @subject = subject
    end

    def generate
      "TODO: insights for #{@subject}"
    end
  end
end
