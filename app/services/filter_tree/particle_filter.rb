module FilterTree
  class ParticleFilter < FilterTree::Filter
    PARTICLE_FILTER_TYPES = %w(event property group_trait score score_trend count).freeze
    MODES_WITHOUT_COMPARISON_STRING = %w(any_value empty in_range in).freeze
    COMPARISON_MODES = %w(
      any_value
      empty
      contains
      starts_with
      begins_with
      ends_with
      equals
      greater_than
      less_than
      greater_than_or_equal_to
      less_than_or_equal_to
      in_range
      in
    ).freeze

    attr_reader :db, :timezone, :property_input, :comparison_mode, :comparison_string, :comparison_items, :min, :max

    validates :type, inclusion: {
      in: PARTICLE_FILTER_TYPES,
      message: "must be one of #{PARTICLE_FILTER_TYPES.map(&:inspect).join(', ')}"
    }
    validates :comparison_mode, inclusion: {
      in: COMPARISON_MODES,
      message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}"
    }, allow_nil: true
    validates :comparison_string, presence: true, if: :comparison_string_required?
    validates :comparison_items, presence: true, array_of_strings: true, if: :comparison_items_required?
    validates :min, numericality: { only_integer: true, less_than: :max }, if: :ranged?
    validates :max, numericality: { only_integer: true, greater_than: :min }, if: :ranged?

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @db = attrs[:db]
      @timezone = attrs[:timezone]
      @property_input = attrs[:property]
      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString]
      @comparison_items = attrs[:comparisonItems]
      @min = attrs[:comparisonRangeMin]
      @max = attrs[:comparisonRangeMax]
    end

    def to_h
      super.merge(
        property: property_name,
        comparisonMode: comparison_mode,
        comparisonString: comparison_string,
        comparisonItems: comparison_items,
        comparisonRangeMin: min,
        comparisonRangeMax: max
      ).compact.with_indifferent_access
    end

    def property_name
      @property_name ||= user_segment? ?
        db.name_for_user_trait(property_input) :
        db.name_for_group_trait(property_input)
    end

    def property
      @property ||= if account_segment?
                      @db.id_for_group_trait(@property_input)
                    else
                      @db.id_for_user_trait(@property_input)
                    end
    end

    private

    def property_exists
      if !property_input.present?
        errors.add(:property, 'can\'t be blank')
      elsif !property.present?
        errors.add(:property, "not found: #{property_input.inspect}")
      end
    end

    def ranged?
      comparison_mode == 'in_range'
    end

    def comparison_string_required?
      comparison_mode && !MODES_WITHOUT_COMPARISON_STRING.include?(comparison_mode)
    end

    def comparison_items_required?
      comparison_mode == 'in'
    end

    def escaped_comparison_string
      @escaped_comparison_string ||= db.escape(comparison_string.to_s.downcase)
    end

    def escaped_comparison_items
      @escaped_comparison_items ||= db.escape(comparison_items.map { |i| i.to_s.downcase })
    end
  end
end
