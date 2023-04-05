# == Schema Information
#
# Table name: connections
#
#  id                          :bigint           not null, primary key
#  score_id                    :integer          not null
#  connection_authorization_id :integer          not null
#  custom_segment_id           :integer
#  config                      :json
#  active                      :boolean          default(TRUE), not null
#  default_segment             :integer
#  product_id                  :integer
#  integration                 :string(255)      not null
#
class Connection < ApplicationRecord
  VALID_INTEGRATIONS = %w[appcues hubspot intercom salesforce segment slack pipedrive copper].freeze

  belongs_to :connection_authorization
  belongs_to :product
  belongs_to :score
  has_many :connection_histories

  delegate :account, to: :score

  validates :connection_authorization_id, presence: true
  validates :score_id, presence: true
  validates :product_id, presence: true
  validates :integration, inclusion: {
                            in: VALID_INTEGRATIONS,
                            message: "must be one of: #{VALID_INTEGRATIONS.join(", ")}",
                          }

  scope :active, -> { where(active: true) }
  scope :connectable, -> { where(integration: VALID_INTEGRATIONS) }
end
