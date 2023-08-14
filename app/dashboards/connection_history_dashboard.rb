require "administrate/base_dashboard"

class ConnectionHistoryDashboard < Administrate::BaseDashboard
  ATTRIBUTE_TYPES = {
      id: Field::Number,
      created_at: Field::DateTime,
      successful_contacts: Field::Number,
      failed_contacts: Field::Number,
      successful_accounts: Field::Number,
      failed_accounts: Field::Number,
    }.freeze

  COLLECTION_ATTRIBUTES = [
    :id,
    :created_at,
    :successful_contacts,
    :failed_contacts,
    :successful_accounts,
    :failed_accounts
  ].freeze
end
