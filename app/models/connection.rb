class Connection < ApplicationRecord
  VALID_INTEGRATIONS = %w[appcues facebook intercom salesforce segment slack].freeze
  CONNECTIONS = (VALID_INTEGRATIONS - %w[facebook]).freeze

  belongs_to :connection_authorization
  belongs_to :product
  belongs_to :score

  delegate :account, to: :score

  validates :connection_authorization_id, presence: true
  validates :score_id, presence: true
  validates :product_id, presence: true
  validates :integration, inclusion: {
    in: VALID_INTEGRATIONS,
    message: "must be one of #{VALID_INTEGRATIONS.map(&:inspect).join(', ')}"
  }

  scope :active, -> { where(active: true) }
  scope :connectable, -> { where(integration: CONNECTIONS) }
end
