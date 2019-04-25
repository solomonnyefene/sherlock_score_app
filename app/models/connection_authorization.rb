class ConnectionAuthorization < ApplicationRecord
  belongs_to :product
  belongs_to :user

  has_many :connections, :dependent => :destroy
  has_many :alerts, :dependent => :destroy

  delegate :account, to: :product

  validates :integration, presence: true
  validates :product, presence: true
  validates :user, presence: true

  scope :salesforce, -> { where(integration: 'salesforce') }
  scope :slack, -> { where(integration: 'slack') }

  def self.for_team_id(team_id)
    where('JSON_EXTRACT(metadata, "$.team_id") = ?', team_id)
  end

  def salesforce_api
    raise 'wrong integration' unless integration == 'salesforce'

    @salesforce_api ||= Providers::Salesforce.new(
      connection_authorization_id: id,
      access_token: credentials['access_token'],
      refresh_token: credentials['refresh_token'],
      urls: metadata['urls']
    )
  end
end
