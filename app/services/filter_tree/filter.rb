module FilterTree
  class Filter
    include ::Query::Snippets
    include ActiveModel::Validations
    include ParamConversion

    BASE_PARAMS = %I(dateRange negate).freeze
    INVALID_DATE_RANGE = "Date range must be a JSON object".freeze

    SCOPES = %w[user account].freeze

    FILTERS = {
      account_member: "FilterTree::AccountMemberFilter",
      activation_rate: "FilterTree::ActivationRateFilter",
      and: "FilterTree::LogicalOperator",
      count: "FilterTree::CountFilter",
      engagement_score: "FilterTree::EngagementScoreFilter",
      event: "FilterTree::EventFilter",
      account_events: "FilterTree::AccountEventFilter",
      frequency: "FilterTree::FrequencyFilter",
      group_trait: "FilterTree::GroupTraitFilter",
      last_active: "FilterTree::LastActiveFilter",
      or: "FilterTree::LogicalOperator",
      # FIXME: trait is known as "property" for legacy reasons:
      property: "FilterTree::TraitFilter",
      score: "FilterTree::ScoreFilter",
      score_trend: "FilterTree::ScoreTrendFilter",
      signed_up_at: "FilterTree::SignedUpAtFilter",
      trait: "FilterTree::TraitFilter",
      xor: "FilterTree::LogicalOperator",
    }.freeze

    INTERNAL_FILTER_TYPES = %w[account_member].freeze

    FILTER_TYPES = (FILTERS.keys.map(&:to_s) - INTERNAL_FILTER_TYPES).freeze

    attr_reader :scope, :type, :date_range_input, :negate, :profile_id, :timezone

    validates :scope, inclusion: {
              in: SCOPES,
              message: "must be one of #{SCOPES.map(&:inspect).join(", ")}",
            }
    validates :type, inclusion: {
             in: FILTER_TYPES,
             message: "must be one of #{FILTER_TYPES.map(&:inspect).join(", ")}",
           }
    validate :date_range_is_valid, if: :date_range_input

    def initialize(**attrs)
      @scope = attrs[:scope] || "user"
      @type = attrs[:type]
      @profile_id = attrs[:profileId]
      @timezone = attrs[:timezone]
      @date_range_input = attrs[:dateRange]
      @negate = ActiveModel::Type::Boolean.new.cast(attrs[:negate]) || false
      @sql = nil
      @args = nil
    end

    def to_h
      {
        type: type,
        negate: negate,
        dateRange: date_range&.to_h,
      }.compact.with_indifferent_access
    end

    def self.from_type(type: nil, timezone:, **attrs)
      return FilterTree::NullFilter.new unless type

      filter_klass = FILTERS[type.to_sym] || name
      filter_klass.constantize.new(
        type: type,
        timezone: timezone,
        profile_id: attrs[:profile_id],
        score_id: attrs[:profile_id],
        enable_profiling: attrs[:enable_profiling],
        **attrs,
      )
    end

    def date_range
      return nil unless date_range_provided?

      @date_range ||= FilterTree::Period.from_type(
        timezone: timezone,
        profile_id: profile_id,
        **date_range_input,
      )
    end

    def user_segment?
      scope == "user"
    end

    def account_segment?
      scope == "account"
    end

    def profile_filter?
      profile_id.present?
    end

    def build_query
      raise NotImplementedError
    end

    def to_sql
      raise RuntimeError, "deprecated! use #sql and #args"
    end

    def sql
      unless @sql
        @args = []
        @sql = build_query
      end

      @sql
    end

    def args
      unless @args
        @args = []
        @sql = build_query
      end

      @args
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
