module FilterTree
  class Filter
    include ActiveModel::Validations
    include ParamConversion

    BASE_PARAMS = %I(dateRange negate).freeze
    INVALID_DATE_RANGE = 'Date range must be a JSON object'.freeze

    FILTERS = {
      and: 'FilterTree::LogicalOperator',
      engagement_score: 'FilterTree::EngagementScoreFilter',
      event: 'FilterTree::EventFilter',
      property: 'FilterTree::PropertyFilter'
    }.freeze

    FILTER_TYPES = FILTERS.keys.map(&:to_s).freeze

    attr_reader :type, :date_range_input, :negate, :db

    validates :negate, inclusion: { in: [true, false], message: 'must be a Boolean' }
    validates :type, inclusion: {
      in: FILTER_TYPES,
      message: "must be one of #{FILTER_TYPES.map(&:inspect).join(', ')}"
    }
    validate :date_range_is_valid, if: :date_range_input

    def initialize(dateRange: nil, options: nil, negate: false, version: nil, within: nil, **attrs)
      @type = attrs[:type]
      @db = attrs[:db]
      @date_range_input = dateRange
      @negate = negate
    end

    def to_h
      {
        type: type,
        negate: negate,
        dateRange: date_range&.to_h
      }.compact.with_indifferent_access
    end

    def self.from_type(type: nil, db:, **attrs)
      return FilterTree::NullFilter.new unless type

      filter_klass = FILTERS[type.to_sym] || name

      filter_klass.constantize.new(type: type, db: db, **attrs)
    end

    def date_range
      return nil unless date_range_provided?

      @date_range ||= begin
        # date_range_input[:timezone] ||= product.timezone_identifier
        FilterTree::Period.from_type(db: db, **date_range_input)
      end
    end

    private

    def date_range_provided?
      date_range_input.is_a?(Hash)
    end

    def date_range_is_valid
      if date_range_provided? && date_range.invalid?
        date_range.errors.full_messages.each do |message|
          errors.add(:base, message)
        end
      elsif !date_range_provided? && date_range_input.present?
        errors.add(:base, INVALID_DATE_RANGE)
      end
    end
  end
end
