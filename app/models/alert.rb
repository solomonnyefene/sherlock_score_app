class Alert < ApplicationRecord
  COMMON_TRAITS = %w[
    activation_rate
    adoption_rate_overall
    adoption_rate_recent
    first_seen
    last_seen
    score
    segments
  ].freeze

  GROUP_TRAIT_PATTERN = /^group_trait_\d+$/.freeze

  GROUP_TRAITS = %w[
    active_user_percentage
    active_users
    total_users
  ].freeze

  TYPE_REQUIRES_SCORE = %w[
    activation_rate
    custom
    score
    segment
  ].freeze

  USER_TRAIT_PATTERN = /^user_trait_\d+$/.freeze

  USER_TRAITS = %w[
    email
    group_name
  ].freeze

  VALID_CHANNELS = %w[slack].freeze

  VALID_FREQUENCIES = %w[
    daily
    realtime
  ].freeze

  VALID_NEW_USER_ACTIONS = %w[
    joined_account
    signed_up
  ].freeze

  VALID_SCOPES = %w[
    account
    user
  ].freeze

  VALID_TYPES = %w[
    activation_rate
    custom
    new_account
    new_user
    score
    segment
  ].freeze

  # disable single table inheritance; allow a "type" column.
  #
  # This isn't a great idea and if you have a chance to fix this,
  # go for it.
  self.inheritance_column = nil

  belongs_to :activation, optional: true
  belongs_to :connection_authorization, optional: true
  belongs_to :product
  belongs_to :score, optional: true, touch: true
  belongs_to :segment, optional: true

  delegate :account, to: :product

  validates :channel,
            inclusion: {
              in: VALID_CHANNELS,
              message: "must be one of: #{VALID_CHANNELS.join(', ')}"
            }
  validates :frequency,
            inclusion: {
              in: VALID_FREQUENCIES,
              message: "must be one of: #{VALID_FREQUENCIES.join(', ')}"
            }
  validates :scope,
            inclusion: {
              in: VALID_SCOPES,
              message: "must be one of: #{VALID_SCOPES.join(', ')}"
            }
  validates :type,
            inclusion: {
              in: VALID_TYPES,
              message: "must be one of: #{VALID_TYPES.join(', ')}"
            }

  validate :valid_activation_filter, if: :activation_filter
  validate :valid_custom_filter, if: :custom_filter
  validate :valid_display_traits, if: :display_traits
  validate :valid_parent_references
  validate :valid_scope
  validate :valid_score_filter, if: :score_filter?
  validate :valid_slack_authorization, if: :slack_channel?
  validates :new_user_action,
            inclusion: {
              in: VALID_NEW_USER_ACTIONS,
              message: "must be one of: #{VALID_NEW_USER_ACTIONS.join(', ')}"
            },
            allow_nil: true
  validates_presence_of :activation, if: :activation_alert?
  validates_presence_of :activation_filter, if: :activation_alert?
  validates_presence_of :custom_filter, if: :custom_alert?
  validates_presence_of :name
  validates_presence_of :new_user_action, if: :new_user_alert?
  validates_presence_of :score, if: :requires_score?
  validates_presence_of :score_filter, if: :score_alert?
  validates_presence_of :segment, if: :segment_alert?
  validates_presence_of :slack_channel_id, if: :slack_channel?

  scope :live, -> { where(live: true) }

  def filters
    @filters ||= begin
      filters = []

      filters << case type
                 when 'segment'
                   segment.filter_tree
                 when 'activation_rate'
                   parse_filter(activation_filter)
                 when 'score'
                   parse_filter(score_filter)
                 when 'new_user'
                   parse_filter(new_user_filter)
                 when 'new_account'
                   parse_filter(new_account_filter)
                 end

      # "custom" alerts use the custom_filter, but other
      # alert types can also populate the custom_filter
      # field as an extra filter
      filters << parse_filter(custom_filter) if custom_filter

      filters.compact!

      raise RuntimeError if filters.empty? # sanity check

      filters
    end
  end

  def parsed_activation_filter
    raise 'not an activation rate alert' unless activation_alert?

    parse_filter(activation_filter)
  end

  def parsed_score_filter
    raise 'not a score alert' unless score_alert?

    parse_filter(score_filter)
  end

  def segment_alert?
    type == 'segment'
  end

  def score_alert?
    type == 'score'
  end

  def activation_alert?
    type == 'activation_rate'
  end

  def new_user_alert?
    type == 'new_user'
  end

  def new_account_alert?
    type == 'new_account'
  end

  def custom_alert?
    type == 'custom'
  end

  def slack_channel?
    channel == 'slack'
  end

  def default_display_traits
    traits = if scope == 'account'
               %w[score active_users total_users]
             else
               %w[score email group_name]
             end

    if activation_alert?
      traits = %w[activation_rate] + traits
    end

    traits
  end

  private

  def parse_filter(filter_definition)
    return if filter_definition.nil?

    FilterTree::Filter.from_type(
      **filter_definition.deep_symbolize_keys,
      profile_id: score_id,
      scope: scope,
      timezone: product.timezone
    )
  end

  def new_user_filter
    case new_user_action
    when 'signed_up'
      signed_up_in_period('today')
    when 'joined_account'
      {
        operands: [
          signed_up_in_period('last_7_days'),
          {
            type: 'account_member'
          }
        ],
        type: 'and'
      }
    end
  end

  def new_account_filter
    signed_up_in_period('today')
  end

  def signed_up_in_period(period)
    {
      date_range: { type: 'preset', preset: period },
      type: 'signed_up_at'
    }
  end

  concerning :Validation do
    def requires_score?
      TYPE_REQUIRES_SCORE.include?(type)
    end

    def check_filter(field, filter_definition)
      unless filter_definition.is_a?(Hash)
        errors.add(field, "is not a JSON object")
        return
      end

      filter = parse_filter(filter_definition)

      if filter.invalid?
        filter.errors.full_messages.each do |message|
          errors.add(field, "is invalid: #{message}")
        end
      end

      filter if filter.valid?
    end

    def valid_custom_filter
      filter = check_filter(:custom_filter, custom_filter)

      return unless filter.present?

      unless filter.is_a?(FilterTree::LogicalOperator)
        # the top-level filter tree node *must* be a LogicalOperator (And/Or), as this
        # class is responsible for profile user and user/group blacklist masking
        errors.add(:custom_filter, 'is invalid: root node must be a logical operator (and/or)')
      end
    end

    def valid_score_filter
      filter = check_filter(:score_filter, score_filter)

      return unless filter.present?

      if !filter.is_a?(FilterTree::ScoreTrendFilter) && !filter.is_a?(FilterTree::ScoreFilter)
        errors.add(:score_filter, 'is invalid: type must be "score" or "score_trend"')
      elsif filter.is_a?(FilterTree::ScoreTrendFilter) && filter.comparison_mode != 'greater_than_or_equal_to'
        errors.add(:score_filter, 'is invalid: score_trend comparison mode must be greater_than_or_equal_to')
      elsif filter.is_a?(FilterTree::ScoreFilter) &&
            filter.comparison_mode != 'greater_than' &&
            filter.comparison_mode != 'less_than'
        errors.add(:score_filter, 'is invalid: score comparison mode must be greater_than or less_than')
      end
    end

    def valid_activation_filter
      filter = check_filter(:activation_filter, activation_filter)

      return unless filter.present?

      if !filter.is_a?(FilterTree::ActivationRateFilter)
        errors.add(:activation_filter, 'is invalid: type must be "activation_rate"')
      elsif filter.comparison_mode != 'greater_than_or_equal_to'
        errors.add(:activation_filter, 'is invalid: activation comparison mode must be greater_than_or_equal_to')
      end
    end

    def valid_slack_authorization
      if connection_authorization&.integration != "slack"
        errors.add(:connection_authorization_id, "is not a valid Slack authorization")
      end
    end

    def valid_scope
      case type
      when 'segment'
        errors.add(:scope, 'does not match segment scope') if segment&.scope != scope
      when 'activation_rate'
        errors.add(:scope, 'does not match activation scope') if activation&.scope != scope
      when 'new_user'
        errors.add(:scope, 'must be "user" for the new_user alert type') unless scope == 'user'
      when 'new_account'
        errors.add(:scope, 'must be "account" for the new_account alert type') unless scope == 'account'
      end
    end

    def valid_display_traits
      if !display_traits.is_a?(Array)
        errors.add(:display_traits, 'must be an array')
      else
        display_traits.each do |display_trait|
          next if COMMON_TRAITS.include?(display_trait)

          if scope == 'account'
            next if GROUP_TRAITS.include?(display_trait) || display_trait =~ GROUP_TRAIT_PATTERN
          else
            next if USER_TRAITS.include?(display_trait) || display_trait =~ USER_TRAIT_PATTERN
          end

          errors.add(:display_traits, "contain invalid or unsupported trait: #{display_trait}")
        end
      end
    end

    def valid_parent_references
      # FIXME: we need these parent validations in other models
      errors.add(:score, "is invalid") if score && score.product.id != product_id
      errors.add(:segment, "is invalid") if segment && (segment.product.id != product_id || segment.score.id != score_id)
      errors.add(:activation, "is invalid") if activation && (activation.product.id != product_id || activation.score.id != score_id)
      errors.add(:connection_authorization, "is invalid") if connection_authorization && connection_authorization.product.id != product_id
    end
  end
end
