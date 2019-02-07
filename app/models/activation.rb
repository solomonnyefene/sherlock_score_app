class Activation < ApplicationRecord
  VALID_SCOPES = %w[user account].freeze

  belongs_to :score

  delegate :product, to: :score
  delegate :account, to: :product

  validates :score_id, presence: true
  validates :scope, presence: true, inclusion: { in: VALID_SCOPES }
  validate :steps_conform_to_spec

  def step_filters(db)
    steps.map do |step|
      FilterTree::Filter.from_type(
        **step.deep_symbolize_keys,
        db: db,
        timezone: product.timezone,
        profile_id: score_id,
        scope: scope
      )
    end
  end

  private

  def steps_conform_to_spec
    if !steps.is_a?(Array) || steps.empty? || steps.any? { |s| !s.is_a?(Hash) }
      errors.add(:base, 'Steps must be a non-empty array of filters')
    else
      ReportingDB::Connection.for_product(product) do |db|
        step_filters(db).each do |filter|
          next unless filter.invalid?

          filter.errors.full_messages.each do |message|
            errors.add(:base, message)
          end
        end
      end
    end
  end
end
