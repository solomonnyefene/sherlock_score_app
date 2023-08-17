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

  def calculate_failure_deviation
    histories = self.connection_histories.where("created_at > ? ",  2.hours.ago)
    succ_contacts = histories.count("successful_contacts").to_f
    unsucc_contacts = histories.count("failed_contacts").to_f
    succ_accounts = histories.count("successful_contacts").to_f
    unsucc_accounts = histories.count("failed_contacts").to_f
    total_contacts = (succ_contacts + unsucc_contacts)
    total_accounts = (succ_accounts + unsucc_accounts)
    contacts_failure_rate = unsucc_contacts / (total_contacts == 0 ? 1 :  total_contacts)
    accounts_failure_rate = unsucc_accounts / (total_accounts == 0 ? 1 :  total_accounts)

    notify_of_deviation("contacts", contacts_failure_rate) if contacts_failure_rate > 0.8
    notify_of_deviation("accounts", accounts_failure_rate) if accounts_failure_rate > 0.8
    notify_of_deviation("contacts", 100) if total_contacts == 0
    notify_of_deviation("accounts", 100) if total_accounts == 0
  end
  def admin_url
    return "#{ENV["APP_ROOT"]}/admin/connections/#{self.id}"
  end
  def notify_of_deviation(scope, failure_rate)
    message = { text: "High Failure Rate on #{scope}\nConnection: #{self.integration.capitalize} Integration \nID: #{self.id} - #{self.admin_url}\nProduct: #{self.product.product_name} - #{self.product.admin_url}\nFailure Rate: #{failure_rate}%" }.to_json
    Faraday.post(ENV["SHERLOCK_NOTIFICATIONS_URL"], message)
  end
end
