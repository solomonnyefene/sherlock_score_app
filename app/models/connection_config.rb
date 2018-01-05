class ConnectionConfig < ApplicationRecord
  belongs_to :connection
  belongs_to :score

  validates :connection_id, presence: true
  validates :score_id, presence: true
  validates :bucket, presence: true, unless: :custom_segment_id?
end
