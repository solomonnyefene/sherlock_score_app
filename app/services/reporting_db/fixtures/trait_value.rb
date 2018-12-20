module ReportingDB
  module Fixtures
    class TraitValue
      attr_reader :value, :id

      def initialize(factory, value, id = nil)
        @factory = factory
        @value = value
        @id = @factory.intern(:trait_values, :value, value, id)
      end
    end
  end
end
