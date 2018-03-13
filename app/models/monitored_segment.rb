class MonitoredSegment < ApplicationRecord
  belongs_to :connection
  belongs_to :score

  delegate :account, to: :score

  enum segment_type: %i[all_quantiles quantile custom]

  validates :connection_id, presence: true
  validates :segment_type, presence: true
  validates :segment, presence: true, unless: :all_quantiles?
end
