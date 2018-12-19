module ReportingDB
  module Fixtures
    class TraitValue
      attr_reader :value, :id

      def initialize(factory, value)
        @factory = factory
        @value = value
        @id = @factory.intern(:trait_values, :value, value)
      end
    end
  end
end
