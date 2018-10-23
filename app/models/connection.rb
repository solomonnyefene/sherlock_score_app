class Connection < ApplicationRecord
  belongs_to :connection_authorization
  belongs_to :product
  belongs_to :score

  delegate :account, to: :score

  validates :connection_authorization_id, presence: true
  validates :score_id, presence: true
  validates :product_id, presence: true
  # Uncomment when we allow control over what segments to connect.
  # validates :default_segment, presence: true, unless: :custom_segment_id?
  # validates :custom_segment_id, presence: true, unless: :default_segment?

  scope :active, -> { where(active: true) }
end
