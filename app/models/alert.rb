# == Schema Information
#
# Table name: alerts
#
#  id                          :bigint           not null, primary key
#  product_id                  :bigint           not null
#  score_id                    :bigint
#  segment_id                  :bigint
#  connection_authorization_id :bigint
#  activation_id               :bigint
#  name                        :string(255)      not null
#  live                        :boolean          default(FALSE), not null
#  filter_type                 :string           not null
#  channel                     :string           not null
#  frequency                   :string           not null
#  scope                       :string           not null
#  activation_filter           :json
#  score_filter                :json
#  custom_filter               :json
#  new_user_action             :string
#  slack_channel_id            :string(255)
#  display_traits              :json
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#  refreshed_at                :datetime
#  delivered_at                :datetime
#  intercom_tag_ids            :string(255)
#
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

  VALID_FILTER_TYPES = %w[
    activation_rate
    custom
    new_account
    new_user
    score
    segment
  ].freeze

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

  audited

  belongs_to :activation, optional: true
  belongs_to :connection_authorization, optional: true
  belongs_to :product
  belongs_to :score, optional: true, touch: true
  belongs_to :segment, optional: true

  has_one :target, dependent: :destroy

  has_many :action_histories, dependent: :destroy

  delegate :account, to: :product

  validate :account_limit?
  validate :valid_activation_filter, if: [:product, :activation_filter]
  validate :valid_custom_filter, if: [:live, :product, :custom_filter]
  validate :valid_display_traits, if: [:product, :display_traits]
  validate :valid_parent_references
  validate :valid_scope
  validate :valid_score_filter, if: [:product, :score_filter?]

  validates :filter_type,
            inclusion: {
              in: VALID_FILTER_TYPES,
              message: "must be one of: #{VALID_FILTER_TYPES.join(', ')}"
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
  validates :new_user_action,
            inclusion: {
              in: VALID_NEW_USER_ACTIONS,
              message: "must be one of: #{VALID_NEW_USER_ACTIONS.join(', ')}"
            },
            allow_nil: true
  validates_presence_of :activation, if: :activation_alert?
  validates_presence_of :activation_filter, if: :activation_alert?
  validates_presence_of :custom_filter, if: [:live, :custom_alert?]
  validates_presence_of :name
  validates_presence_of :new_user_action, if: :new_user_alert?
  validates_presence_of :score, if: [:live, :requires_score?]
  validates_presence_of :score_filter, if: :score_alert?
  validates_presence_of :segment, if: :segment_alert?

  scope :live, -> { where(live: true) }

  def filters
    @filters ||= begin
      filters = []

      filters << case filter_type
                 when "segment"
                   segment.filter_tree
                 when "activation_rate"
                   parse_filter(activation_filter)
                 when "score"
                   parse_filter(score_filter)
                 when "new_user"
                   parse_filter(new_user_filter)
                 when "new_account"
                   parse_filter(new_account_filter)
      end

      # "custom" alerts use the custom_filter, but other
      # filter_types can also populate the custom_filter
      # field as an extra filter
      filters << parse_filter(custom_filter) if custom_filter

      filters.compact!

      raise RuntimeError if filters.empty? # sanity check

      filters
    end
  end

  def parsed_activation_filter
    raise "not an activation rate alert" unless activation_alert?

    parse_filter(activation_filter)
  end

  def parsed_score_filter
    raise "not a score alert" unless score_alert?

    parse_filter(score_filter)
  end

  def segment_alert?
    filter_type == "segment"
  end

  def score_alert?
    filter_type == "score"
  end

  def activation_alert?
    filter_type == "activation_rate"
  end

  def new_user_alert?
    filter_type == "new_user"
  end

  def new_account_alert?
    filter_type == "new_account"
  end

  def custom_alert?
    filter_type == "custom"
  end

  def slack_channel?
    target.slack?
  end

  def default_display_traits
    traits = if scope == "account"
      %w[score active_users total_users]
             else
               %w[score email group_name]
    end

    if activation_alert?
      traits = %w[activation_rate] + traits
    end

    traits
  end

  def account_scope?
    return self.scope == "account"
  end

  def user_scope?
    return self.scope == "user"
  end

  private

    delegate :account_limit, to: :account

    def account_limit?
      errors.add(:limit, "has been reached. Please upgrade your plan") if
        live &&
          product &&
          account_limit&.actions &&
          product.alerts.live.count >= account_limit&.actions
    end

    def parse_filter(filter_definition)
      return if filter_definition.nil?
      FilterTree::Filter.from_type(
        **filter_definition.deep_symbolize_keys,
        profile_id: score_id,
        scope: scope,
        score_id: score_id,
        timezone: product.timezone
      )
    end

    def new_user_filter
      case new_user_action
      when "signed_up"
        signed_up_in_period("today")
      when "joined_account"
        {
          operands: [
            signed_up_in_period("last_7_days"),
            {
              type: "account_member"
            }
          ],
          type: "and"
        }
      end
    end

    def new_account_filter
      signed_up_in_period("today")
    end

    def signed_up_in_period(period)
      {
        date_range: { type: "preset", preset: period },
        type: "signed_up_at"
      }
    end

    concerning :Validation do
      def requires_score?
        TYPE_REQUIRES_SCORE.include?(filter_type)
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
          errors.add(:custom_filter, "is invalid: root node must be a logical operator (and/or)")
        end
      end

      def valid_score_filter
        filter = check_filter(:score_filter, score_filter)

        return unless filter.present?

        if !filter.is_a?(FilterTree::ScoreTrendFilter) && !filter.is_a?(FilterTree::ScoreFilter)
          errors.add(:score_filter, 'is invalid: type must be "score" or "score_trend"')
        elsif filter.is_a?(FilterTree::ScoreTrendFilter) && filter.comparison_mode != "greater_than_or_equal_to"
          errors.add(:score_filter, "is invalid: score_trend comparison mode must be greater_than_or_equal_to")
        elsif filter.is_a?(FilterTree::ScoreFilter) &&
              filter.comparison_mode != "greater_than" &&
              filter.comparison_mode != "less_than"
          errors.add(:score_filter, "is invalid: score comparison mode must be greater_than or less_than")
        end
      end

      def valid_activation_filter
        filter = check_filter(:activation_filter, activation_filter)

        return unless filter.present?

        if !filter.is_a?(FilterTree::ActivationRateFilter)
          errors.add(:activation_filter, 'is invalid: type must be "activation_rate"')
        elsif filter.comparison_mode != "greater_than_or_equal_to"
          errors.add(:activation_filter, "is invalid: activation comparison mode must be greater_than_or_equal_to")
        end
      end

      def valid_scope
        case filter_type
        when "segment"
          errors.add(:scope, "does not match segment scope") if segment&.scope != scope
        when "activation_rate"
          errors.add(:scope, "does not match activation scope") if activation&.scope != scope
        when "new_user"
          errors.add(:scope, 'must be "user" for the new_user alert filter_type') unless scope == "user"
        when "new_account"
          errors.add(:scope, 'must be "account" for the new_account alert filter_type') unless scope == "account"
        end
      end

      def valid_display_traits
        if !display_traits.is_a?(Array)
          errors.add(:display_traits, "must be an array")
        else
          display_traits.each do |display_trait|
            next if COMMON_TRAITS.include?(display_trait)
            if scope == "account"
              next if GROUP_TRAITS.include?(display_trait) || display_trait =~ GROUP_TRAIT_PATTERN
            else
              next if USER_TRAITS.include?(display_trait) || display_trait =~ USER_TRAIT_PATTERN
            end
            # errors.add(:display_traits, "contain invalid or unsupported trait: #{display_trait}")
          end
        end
      end

      def valid_parent_references
        # FIXME: we need these parent validations in other models
        errors.add(:score, "is invalid") if score && score.product.id != product_id
        errors.add(:segment, "is invalid") if segment && (segment.product.id != product_id || segment.score.id != score_id)
        errors.add(:activation, "is invalid") if activation && (activation.product.id != product_id || activation.score.id != score_id)
      end
    end
end
