# == Schema Information
#
# Table name: targets
#
#  id                          :bigint           not null, primary key
#  name                        :string(255)      not null
#  detail                      :json
#  alert_id                    :bigint           not null
#  connection_authorization_id :bigint
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#
# Public: A Target is used to record the details of a service that we
#         want to send an Alert to, eg. Slack, Hubspot.
class Target < ApplicationRecord
  belongs_to :alert
  belongs_to :connection_authorization, optional: true

  validate :valid_authorization, if: :requires_connection_authorization?
  validates :alert, presence: true
  validates :name, presence: true, inclusion: { in: %w[email hubspot slack webhook intercom segment] }

  def requires_connection_authorization?
    name && %w[hubspot slack segment].include?(name)
  end

  def slack?
    name&.to_sym == :slack
  end

  def hubspot?
    name&.to_sym == :hubspot
  end
  def intercom?
    name&.to_sym == :intercom
  end
  def segment?
    name&.to_sym == :segment
  end

  def outreach?
    name&.to_sym == :email
  end

  def outreach_draft?
    outreach? and self.detail['action'].to_sym == :draft
  end

  private

  def valid_authorization
    if connection_authorization&.integration&.to_sym != name.to_sym
      errors.add(
        :connection_authorization_id,
        "is not a valid #{name.capitalize} authorization"
      )
    end
  end
end
