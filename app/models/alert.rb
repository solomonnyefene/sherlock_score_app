class Alert < ApplicationRecord
  VALID_TYPES = %w[segment custom score activation_rate new_user new_account]
  VALID_CHANNELS = %w[slack]
  VALID_FREQUENCIES = %w[realtime daily]
  VALID_SCOPES = %w[user account]

  TYPE_REQUIRING_FILTER = %w[custom score activation_rate]

  VALID_NEW_USER_ACTIONS = %w[signed_up joined_account]

  self.inheritance_column = nil # disable single table inheritance; allow a "type" column

  belongs_to :product
  belongs_to :score # for now, all alert types are scoped to a score, so make it non-optional
  belongs_to :segment, optional: true
  belongs_to :connection_authorization, optional: true
  belongs_to :activation, optional: true

  delegate :account, to: :product

  validates_presence_of :name

  validates :type, inclusion: { in: VALID_TYPES, message: "must be one of #{VALID_TYPES.map(&:inspect).join(', ')}" }
  validates :channel, inclusion: { in: VALID_CHANNELS, message: "must be one of #{VALID_CHANNELS.map(&:inspect).join(', ')}" }
  validates :frequency, inclusion: { in: VALID_FREQUENCIES, message: "must be one of #{VALID_FREQUENCIES.map(&:inspect).join(', ')}" }
  validates :scope, inclusion: { in: VALID_SCOPES, message: "must be one of #{VALID_SCOPES.map(&:inspect).join(', ')}" }

  validates_presence_of :segment, if: :segment_alert?
  validates_presence_of :activation, if: :activation_rate_alert?

  validates_presence_of :filter_definition, if: :require_filter_definition?
  validate :valid_filter_definition, if: :filter_definition

  validates_presence_of :new_user_action, if: :new_user_alert?
  validates :new_user_action, inclusion: { in: VALID_NEW_USER_ACTIONS, message: "must be one of #{VALID_NEW_USER_ACTIONS.map(&:inspect).join(', ')}" }, allow_nil: true

  validate :valid_slack_authorization, if: :slack_channel?
  validates_presence_of :slack_channel_id, if: :slack_channel?

  validate :valid_scope

  validate :valid_parent_references

  scope :live, -> { where(live: true) }

  def filters
    @filters ||= begin
       filters = []

       filters << segment.filter_tree if segment_alert?
       filters << parsed_filter_definition if filter_definition.present?

       raise RuntimeError if filters.empty? # sanity check

       filters
    end
  end

  def activation_rate_filter
    raise 'not an activation rate alert' unless activation_rate_alert?

    filters.last.operands.first
  end

  def score_filter
    raise 'not a score alert' unless score_alert?

    filters.last.operands.first
  end

  private

  def segment_alert?
    type == 'segment'
  end

  def score_alert?
    type == 'score'
  end

  def activation_rate_alert?
    type == 'activation_rate'
  end

  def new_user_alert?
    type == 'new_user_alert'
  end

  def new_account_alert?
    type == 'new_account_alert'
  end

  def require_filter_definition?
    TYPE_REQUIRING_FILTER.include?(type)
  end

  def valid_filter_definition
    if !filter_definition.is_a?(Hash)
      errors.add(:filter_definition, "is not a JSON object")
    else
      filter_tree = parsed_filter_definition

      if filter_tree.invalid?
        filter_tree.errors.full_messages.each do |message|
          errors.add(:filter_definition, "is invalid: #{message}")
        end
      elsif !filter_tree.is_a?(FilterTree::LogicalOperator)
        # the top-level filter tree node *must* be a LogicalOperator (And/Or), as this
        # class is responsible for profile user and user/group blacklist masking
        errors.add(:filter_definition, 'is invalid: root node must be a logical operator')
      elsif (type == 'activation_rate' || type == 'score') && filter_tree.type != 'and'
        errors.add(:filter_definition, "is invalid: root node must be a conjunction for the #{type} alert type")
      elsif type == 'activation_rate' && !filter_tree.operands.first.is_a?(FilterTree::ActivationRateFilter)
        errors.add(:filter_definition, 'is invalid: root node must have an activation rate filter as the first operand')
      elsif type == 'score' && !(filter_tree.operands.first.is_a?(FilterTree::ScoreTrendFilter) || filter_tree.operands.first.is_a?(FilterTree::ScoreFilter))
        errors.add(:filter_definition, 'is invalid: root node must have a score or score trend filter as the first operand')
      end
    end
  end

  def parsed_filter_definition
    return if filter_definition.nil?

    FilterTree::Filter.from_type(
      **filter_definition.deep_symbolize_keys,
      timezone: product.timezone,
      profile_id: score_id,
      scope: scope
    )
  end

  def slack_channel?
    channel == 'slack'
  end

  def valid_slack_authorization
    if connection_authorization&.integration != "slack"
      errors.add(:connection_authorization_id, "is not a valid Slack authorization")
    end
  end

  def valid_scope
    if segment_alert? && segment&.scope != scope
      errors.add(:scope, 'does not match segment scope')
    elsif activation_rate_alert? && activation&.scope != scope
      errors.add(:scope, 'does not match activation scope')
    elsif new_user_alert? && scope != 'user'
      errors.add(:scope, 'must be "user" for the new_user alert type')
    elsif new_account_alert? && scope != 'account'
      errors.add(:scope, 'must be "account" for the new_account alert type')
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
