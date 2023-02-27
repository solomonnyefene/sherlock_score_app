# == Schema Information
#
# Table name: connection_authorizations
#
#  id          :bigint           not null, primary key
#  product_id  :integer          not null
#  credentials :json
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  integration :string(255)      not null
#  user_id     :string(255)      not null
#  metadata    :json
#
# Public: Stores the credentials for a 3rd party integration.
#
#         We use this object to keep a record of an association between
#         a `Product` and a 3rd party integration, such as Intercom.
#
#         As well as storing the credentials returned by the OAuth handshake,
#         we also store the user who created the connection.
class ConnectionAuthorization < ApplicationRecord
  belongs_to :product
  belongs_to :user

  has_many :connections, dependent: :destroy
  has_many :targets, dependent: :nullify

  validates :integration, presence: true
  validates :product, presence: true
  validates :user, presence: true
  validate :google_auth_unique, on: :create

  scope :salesforce, -> { where(integration: 'salesforce') }
  scope :slack, -> { where(integration: 'slack') }
  scope :pipedrive, -> { where(integration: 'pipedrive') }

  after_create :setup_initial_connection


  delegate :account, to: :product

  # Public: Return the credentials for the most recently created active
  #         connection that matches the provided name.
  #
  #         There are a few places in the app where we need credentials
  #         to be able to make calls to the API. This allows us to centralise
  #         the logic for fetching a valid set.
  #
  # Returns a Hash with Strings for the keys and values.
  def self.active_credentials(integration)
    includes(:connections)
      .where(connections: { active: true }, integration: integration)
      .last
      &.credentials
  end

  def self.for_team_id(team_id)
    where('JSON_EXTRACT(metadata, "$.team_id") = ?', team_id)
  end

  def self.for_pipedrive_company_id(id)
    where('integration = ? AND metadata->"$.company_id" = ?', 'pipedrive', id)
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

  def hubspot_api
    @hubspot_api ||= Providers::Hubspot::Connection.new(
      credentials.symbolize_keys
    )
  end

  # Return the scopes permitted for this set of credentials.
  def scopes
    case integration
    when "hubspot"
      hubspot_api.get_credential_info['scopes']
    else
      []
    end
  end
  
  def setup_initial_connection # JLK - This was a quick fix for preventing breaking segment integrations
    if self.integration == "segment" && self.connections.blank?
      score = self.product.scores.first
      self.connections.create!(product_id: self.product_id, integration: self.integration, score: score)
    end
  end
  private
  

  def google_auth_unique
    errors.add(:integration, 'already exists') if integration == 'google-oauth2' &&
      self.class.exists?(integration: 'google-oauth2', product_id: product_id, user_id: user_id)
  end
end
