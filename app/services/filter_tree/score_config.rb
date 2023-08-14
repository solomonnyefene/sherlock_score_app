module FilterTree
  class ScoreConfig
    include ActiveModel::Validations
    include ParamConversion

    attr_reader :timezone, :subject

    MAX_EVENTS = 50
    MIN_WEIGHT = 1
    MAX_WEIGHT = 10
    MINIMUM_LOOKBACK_MS = 1 * 24 * 60 * 60 * 1000
    MAXIMUM_LOOKBACK_MS = 30 * 24 * 60 * 60 * 1000

    VALID_KEYS = %i(eventWeights lookback relativeTo dateRange censorAt rescale).freeze

    validates :lookback, numericality: {
      only_integer: true,
      greater_than_or_equal_to: MINIMUM_LOOKBACK_MS,
      less_than_or_equal_to: MAXIMUM_LOOKBACK_MS
    }, if: :lookback?

    validates :rescale, inclusion: {
      in: [true, false],
      message: "must be a Boolean"
    }, allow_nil: true

    validate :censor_at_is_required_if_rescaling
    validate :filters_conform_to_spec
    validate :limited_event_count
    validate :no_extraneous_keys
    validate :weights_are_bounded
    validate :no_duplicate_filters

    validate :relative_to_is_json, if: :relative_to?
    validate :relative_to_is_valid, if: :relative_to_hash?

    validates :censor_at, numericality: {
      only_integer: true,
      greater_than: 0
    }, allow_nil: true

    validate :date_range_is_json, if: :date_range?
    validate :date_range_is_valid, if: :date_range_hash?

    validate :date_range_or_lookback, if: :config?

    def initialize(timezone: nil, **subject)
      convert_kwargs_to_camel_case!(subject)

      @timezone = timezone
      @subject = subject
    end

    def to_h
      overrides = if date_range?
        start_timestamp = date_range_period.start_date.to_i * 1000
        end_timestamp = (date_range_period.end_date.to_i + 1) * 1000
        {
          lookback: (end_timestamp - start_timestamp),
          relativeTo: end_timestamp
        }
                  else
                    relative_to = relative_to_period&.start_date&.to_i
                    relative_to_ms = relative_to * 1000 if relative_to
                    {
                      relativeTo: relative_to_ms
                    }
      end

      translated_filters = event_weights.map do |pair|
        {
          filter: to_filter(pair[:filter].to_h).to_h,
          weight: pair[:weight].to_i
        }
      end

      config.merge(overrides).merge(
        event_weights: translated_filters,
        eventWeights: nil,
      ).compact
    end

    private

      def config
        @config ||= @subject.deep_symbolize_keys
      end

      def config?
        config.present?
      end

      def to_filter(params)
        FilterTree::Filter.from_type(
          timezone: timezone,
          **params.deep_symbolize_keys,
          scope: "user"
        )
      end

      def event_weights
        config[:eventWeights].to_a
      end

      def filters
        @filters ||= event_weights.map do |event_weight|
          to_filter(event_weight[:filter].to_h)
        end
      end

      def weights
        @weights ||= event_weights.map do |event_weight|
          event_weight[:weight].to_i
        end
      end

      def lookback
        config[:lookback]
      end

      def censor_at
        config[:censorAt]
      end

      def rescale
        config[:rescale]
      end

      def relative_to
        config[:relativeTo]
      end

      def date_range
        config[:dateRange]
      end

      def date_range?
        date_range.present?
      end

      def date_range_hash?
        date_range.is_a? Hash
      end

      def date_range_period
        if date_range?
          @date_range_period ||= FilterTree::Period.from_type(
            timezone: timezone,
            **date_range
          )
        end
      end

      def date_range_is_json
        if date_range? && !date_range_hash?
          errors.add(:date_range, "must be a JSON object")
        end
      end

      def date_range_is_valid
        return if date_range_period.valid?

        date_range_period.errors.full_messages.each do |message|
          errors.add(:date_range, message)
        end
      end

      def lookback?
        lookback.present?
      end

      def relative_to?
        relative_to.present?
      end

      def relative_to_hash?
        relative_to.is_a? Hash
      end

      def relative_to_period
        if relative_to?
          @relative_to_period ||= FilterTree::Period.from_type(
            timezone: timezone,
            **relative_to
          )
        end
      end

      def relative_to_is_json
        if relative_to? && !relative_to_hash?
          errors.add(:relative_to, "must be a JSON object")
        end
      end

      def relative_to_is_valid
        return if relative_to_period.valid?

        relative_to_period.errors.full_messages.each do |message|
          errors.add(:relative_to, message)
        end
      end

      def filters_conform_to_spec
        return if filters.all?(&:valid?)

        filters.each do |filter|
          filter.errors.full_messages.each do |message|
            errors.add(:base, message)
          end
        end
      end

      def limited_event_count
        return unless event_weights.length > MAX_EVENTS

        errors.add(:base, "Too many weighted events (max is #{MAX_EVENTS})")
      end

      def no_extraneous_keys
        unless (config.keys - VALID_KEYS).empty?
          errors.add(:base, "Configuration contains top-level keys other than '#{VALID_KEYS.join("', '")}'")
        end

        unless (event_weights.flat_map(&:keys) - %i(filter weight)).empty?
          errors.add(:base, 'Event weights contain keys other than "filter" and "weight"')
        end
      end

      def weights_are_bounded
        return if weights.empty?

        if weights.min < MIN_WEIGHT
          errors.add(:base, "Minimum event weight is #{MIN_WEIGHT}")
        end

        if weights.max > MAX_WEIGHT
          errors.add(:base, "Maximum event weight is #{MAX_WEIGHT}")
        end
      end

      def no_duplicate_filters
        return unless filters.all?(&:valid?)
        filter_hashes = filters.map(&:to_h)

        if filter_hashes.find { |filter_hash| filter_hashes.count(filter_hash) > 1 }
          errors.add(:base, "Event weights contain duplicate filters")
        end
      end

      def date_range_or_lookback
        errors.add(:base, "A date range or lookback is required") unless date_range? || lookback?
      end

      def censor_at_is_required_if_rescaling
        errors.add(:censor_at, "is required if rescaling") if rescale && !censor_at.present?
      end
  end
end
