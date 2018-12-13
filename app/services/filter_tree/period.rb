module FilterTree
  module Period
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
