module FilterTree
  class ComparisonFilter < FilterTree::Filter
    include DateRangeHelpers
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

    MODES_WITHOUT_COMPARISON_STRING = %w(any_value empty in_range).freeze

    POSSIBLY_NUMERIC_MODES = %w(
      equals
      greater_than
      less_than
      greater_than_or_equal_to
      less_than_or_equal_to
      in_range
    ).freeze

    POSSILBLY_DATETIME_TYPES = %w(
      preset
      after
      before
      between
      exactly
      on
    ).freeze

    OPERATORS = {
      equals: "=",
      exactly: "=",
      on: "=",
      greater_than: ">",
      after: ">",
      less_than: "<",
      before: "<",
      greater_than_or_equal_to: ">=",
      less_than_or_equal_to: "<=",
    }.freeze

    LIKE_VALUES = {
      contains: 'LOWER(CONCAT("%", ?, "%"))',
      starts_with: 'LOWER(CONCAT(?, "%"))',
      begins_with: 'LOWER(CONCAT(?, "%"))',
      ends_with: 'LOWER(CONCAT("%", ?))',
    }.freeze

    attr_reader :comparison_mode, :comparison_string, :min, :max

    validates :comparison_mode, inclusion: {
                                  in: COMPARISON_MODES,
                                  message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(", ")}",
                                }, allow_nil: true
    validates :comparison_string, presence: true, if: :comparison_string_required?
    validates :min, numericality: { only_integer: true, less_than_or_equal_to: :max }, if: :ranged?
    validates :max, numericality: { only_integer: true, greater_than_or_equal_to: :min }, if: :ranged?

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)
      @ambit = attrs[:ambit]
      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString]
      @min = attrs[:comparisonRangeMin]
      @max = attrs[:comparisonRangeMax]
    end

    def to_h
      super.merge(
        comparisonMode: comparison_mode,
        comparisonString: comparison_string,
        comparisonRangeMin: min,
        comparisonRangeMax: max,
      ).compact.with_indifferent_access
    end

    def date_range_type
      date_range_input&.dig(:type)
    end

    def date_range_value
      date_range_input&.dig(:date)
    end

    protected

      def coerce(expr)
        if POSSIBLY_NUMERIC_MODES.include?(comparison_mode) && input_values.all?(&method(:numeric?))
          # this is a MySQL hack to convert a string to some numeric type. There's a `CAST(expr AS type)`
          # available (https://dev.mysql.com/doc/refman/5.5/en/cast-functions.html#function_cast) but
          # no FLOAT type, only SIGNED and DECIMAL. This particular expression appears to give better
          # results when comparing FLOAT values
          "((#{expr})+0)"
        elsif in_datetime_type
          "(UNIX_TIMESTAMP(DATE(#{(expr)})) * 1000)"
        else
          "LOWER(#{expr})"
        end
      end

    private

      def in_datetime_type
        POSSILBLY_DATETIME_TYPES.include?(date_range_type)
      end

      def ranged?
        comparison_mode == "in_range"
      end

      def comparison_string_required?
        comparison_mode && !MODES_WITHOUT_COMPARISON_STRING.include?(comparison_mode) && !in_datetime_type
      end

      def comparison_sql
        return unless comparison_mode || in_datetime_type
        mode = in_datetime_type ? date_range_type.to_sym : comparison_mode.to_sym
        if OPERATORS.key?(mode) && !in_datetime_type
          args_val = in_datetime_type ? date_range_value : comparison_string

          @args << args_val
          "#{OPERATORS[mode]} #{placeholder}"
        elsif LIKE_VALUES.key?(mode)
          # FIXME: what if the comparison string contains a % character?
          @args << comparison_string
          "LIKE #{LIKE_VALUES[mode]}"
        elsif comparison_mode == "empty"
          # FIXME: should an empty (not-null) string "" match too?
          "IS NULL"
        elsif in_datetime_type
          FilterTree::Period.from_type(**date_range_input).to_timestamp_sql
        elsif comparison_mode == "in_range"
          new_min = @ambit.to_s.end_with?("_percentage") ? (min.to_f / 100).round(5) : min
          new_max = @ambit.to_s.end_with?("_percentage") ? (max.to_f / 100).round(5) : max
          @args << new_min
          @args << new_max
          "BETWEEN #{placeholder} AND #{placeholder}"
        end
      end

      def placeholder
        coerce("?")
      end

      def input_values
        if ranged?
          [min, max]
        elsif comparison_string_required?
          [comparison_string]
        else
          []
        end
      end

      def numeric?(value)
        value.to_s =~ /^\d+(\.\d+)?$/
      end
  end
end
