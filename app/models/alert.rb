class Alert < ApplicationRecord
  belongs_to :product
  belongs_to :score
  belongs_to :segment
  belongs_to :connection_authorization
  belongs_to :activation

  delegate :account, to: :product

  validates_presence_of :product
  validates_presence_of :name

  # FIXME: are these needed?
  validates_presence_of :type
  validates_presence_of :channel
  validates_presence_of :frequency
  validates_presence_of :scope

  validates_inclusion_of :type, in: %w(segment custom score activation_rate)
  validates_inclusion_of :channel, in: %w(slack)
  validates_inclusion_of :frequency, in: %w(realtime daily)
  validates_inclusion_of :scope, in: %w(user account)

  # FIXME: validate:
  # - filter_definition is either null or a valid filter
  # - if channel is slack, a connection_authorization_id is present, and the auth exists and has integration==slack
  # - if type is score, the score_id is present and score exists
  # - if type is segment, the segment_id is present and the segment exists
  # - if type is activation_rate, the activation_id is present and the activation exists
  # - if type is custom, a filter_definition is present
  # - scope matches the linked segment or activation (if applicable)
end
