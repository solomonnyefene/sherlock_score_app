# == Schema Information
#
# Table name: activations
#
#  id       :bigint           not null, primary key
#  score_id :bigint
#  scope    :string(255)      not null
#  steps    :json
#  intro    :json
#
class Activation < ApplicationRecord
  VALID_SCOPES = %w[user account].freeze

  # totally arbitrary limit for now. We can raise this in future if necessary
  MAX_STEPS = 10

  audited

  belongs_to :score, touch: true

  has_many :activation_steps, dependent: :destroy
  has_many :alerts, dependent: :destroy

  accepts_nested_attributes_for :activation_steps, allow_destroy: true

  delegate :product, to: :score
  delegate :account, to: :product

  validates :score_id, presence: true
  validates :scope, presence: true, inclusion: { in: VALID_SCOPES }
  validate :steps_conform_to_spec

  scope :user, -> { where(scope: "user") }
  scope :account, -> { where(scope: "account") }

  def intro_html
    WysiwygFormatter.new(intro).to_html
  end

  def step_filters
    @step_filters ||= steps.map do |step|
      FilterTree::Filter.from_type(
        **step.deep_symbolize_keys,
        profile_id: score_id,
        scope: scope,
        timezone: product.timezone
      )
    end
  end

  def steps
    activation_steps.map(&:filter)
  end

  def steps=(values)
    return unless values&.respond_to?(:map)

    current_steps_to_remove = activation_steps.map do |step|
      { id: step.id, _destroy: "1" }
    end

    new_steps = values.map do |value|
      return unless value.is_a?(Hash)

      { filter: value }
    end.compact

    self.activation_steps_attributes = current_steps_to_remove + new_steps
  end

  def duplicate
    new_activation = self.dup
    new_activation.activation_steps << self.activation_steps.map(&:dup)
    return new_activation
  end

  private

    def steps_conform_to_spec
      if activation_steps.length.zero?
        errors.add(:activation_steps, "must have at least 1 filter")
      elsif activation_steps.length > (id ? MAX_STEPS * 2 : MAX_STEPS)
        errors.add(:activation_steps, "can have at most #{MAX_STEPS} filters")
      else
        step_filters.each do |filter_tree|
          next unless filter_tree.invalid?

          filter_tree.errors.full_messages.each do |message|
            errors.add(:activation_steps, message)
          end
        end
      end
    end
end
