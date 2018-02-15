module FilterTree
  module Period
    BEGINNING_OF_TIME = '1970-01-02T00:00:00Z'.freeze
    END_OF_DAYS = '2050-01-01T00:00:00Z'.freeze
    TYPES = {
      between: FilterTree::Period::Between,
      before: FilterTree::Period::Before,
      after: FilterTree::Period::After,
      on: FilterTree::Period::On,
      preset: FilterTree::Period::Preset
    }.freeze

    def self.from_type(**attrs)
      klass = TYPES[attrs[:type]&.to_sym] || FilterTree::Period::Base

      klass.new(attrs)
    end
  end
end
