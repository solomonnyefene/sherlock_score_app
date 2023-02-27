# == Schema Information
#
# Table name: accounts
#
#  id                           :bigint           not null, primary key
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  monthly_active_users_allowed :integer          default(10000), not null
#  scoring_profiles_allowed     :integer          default(3), not null
#  seats_allowed                :integer          default(20), not null
#  custom_segments_allowed      :integer          default(10), not null
#  integrated_segment           :boolean
#  received_data                :boolean          default(FALSE), not null
#  received_data_at             :datetime
#
class Account < ApplicationRecord
  has_many :accounts_users
  has_many :users, through: :accounts_users
  has_many :products
  has_one :account_limit, dependent: :destroy
  has_one :subscription, dependent: :destroy

  scope :active, lambda {
    includes(:subscription)
      .where(subscriptions: { status: :trialing })
      .where('subscriptions.trial_end > ?', Time.zone.now)
      .or(includes(:subscription).where(subscriptions: { status: :active }))
  }

  scope :no_data, -> { where(received_data: false) }

  TRACKING_STATUSES = {
    active: :paid,
    canceled: :cancelled
  }.freeze

  def flipper_id
    "Account:#{id}"
  end

  def tracking_status
    TRACKING_STATUSES[subscription&.status&.to_sym] || :trial
  end

  def owner
    User.owner_of_account(id)
  end
end
