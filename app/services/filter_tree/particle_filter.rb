module FilterTree
  class ParticleFilter < FilterTree::Filter
    PARTICLE_FILTER_TYPES = %w(event property group_trait score score_trend count).freeze
    MODES_WITHOUT_COMPARISON_STRING = %w(any_value empty in_range).freeze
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
    ).freeze

    OPERATORS = {
      equals: '=',
      greater_than: '>',
      less_than: '<',
      greater_than_or_equal_to: '>=',
      less_than_or_equal_to: '<='
    }.freeze

    attr_reader :db, :timezone, :trait_input, :comparison_mode, :comparison_string, :min, :max

    validates :type, inclusion: {
      in: PARTICLE_FILTER_TYPES,
      message: "must be one of #{PARTICLE_FILTER_TYPES.map(&:inspect).join(', ')}"
    }
    validates :comparison_mode, inclusion: {
      in: COMPARISON_MODES,
      message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}"
    }, allow_nil: true
    validates :comparison_string, presence: true, if: :comparison_string_required?
    validates :min, numericality: { only_integer: true, less_than_or_equal_to: :max }, if: :ranged?
    validates :max, numericality: { only_integer: true, greater_than_or_equal_to: :min }, if: :ranged?

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @db = attrs[:db]
      @timezone = attrs[:timezone]
      # FIXME: trait is known as "property" for legacy reasons
      @trait_input = attrs[:property]
      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString]
      @min = attrs[:comparisonRangeMin]
      @max = attrs[:comparisonRangeMax]
    end

    def to_h
      super.merge(
        # FIXME: trait is known as "property" for legacy reasons
        property: trait_name,
        comparisonMode: comparison_mode,
        comparisonString: comparison_string,
        comparisonRangeMin: min,
        comparisonRangeMax: max
      ).compact.with_indifferent_access
    end

    def trait_name
      return if @trait_input.nil?

      @trait_name ||= user_segment? ?
        db.name_for_user_trait(@trait_input) :
        db.name_for_group_trait(@trait_input)
    end

    def trait
      return if @trait_input.nil?

      @trait ||= if account_segment?
                   @db.id_for_group_trait(@trait_input)
                 else
                   @db.id_for_user_trait(@trait_input)
                 end
    end

    private

    def trait_exists
      if !trait_input.present?
        errors.add(:property, 'can\'t be blank')
      elsif !trait.present?
        errors.add(:property, "not found: #{trait_input.inspect}")
      end
    end

    def ranged?
      comparison_mode == 'in_range'
    end

    def comparison_string_required?
      comparison_mode && !MODES_WITHOUT_COMPARISON_STRING.include?(comparison_mode)
    end

    def comparison_sql
      # FIXME: what if the comparison string contains a % character?
      # FIXME: should an empty (not-null) string "" match `empty` below?

      if comparison_mode && !(operator = OPERATORS[comparison_mode.to_sym]).nil?
        @args << comparison_string
        "#{operator} ?"
      elsif comparison_mode == 'empty'
        'IS NULL'
      elsif comparison_mode == 'in_range'
        @args << min
        @args << max
        "BETWEEN ? AND ?"
      elsif comparison_mode == 'contains'
        @args << comparison_string
        "LIKE LOWER(CONCAT('%', ?, '%'))"
      elsif comparison_mode == 'starts_with' || comparison_mode == 'begins_with'
        @args << comparison_string
        "LIKE LOWER(CONCAT(?, '%'))"
      elsif comparison_mode == 'ends_with'
        @args << comparison_string
        "LIKE LOWER(CONCAT('%', ?))"
      else
        'IS NOT NULL'
      end
    end
  end
end
