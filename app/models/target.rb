# Public: A Target is used to record the details of a service that we
#         want to send an Alert to, eg. Slack, Hubspot.
class Target < ApplicationRecord
  belongs_to :alert
  belongs_to :connection_authorization

  validate :valid_slack_authorization, if: :slack?
  validates :alert, presence: true
  validates :name, presence: true, inclusion: { in: %w[slack] }

  def slack?
    name&.to_sym == :slack
  end

  private

  def valid_slack_authorization
    if connection_authorization&.integration&.to_sym != :slack
      errors.add(:connection_authorization_id, 'is not a valid Slack authorization')
    end
  end
end
