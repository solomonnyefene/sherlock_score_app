# == Schema Information
#
# Table name: refreshes
#
#  id         :bigint           not null, primary key
#  score_id   :integer
#  duration   :integer
#  status     :string(255)      default("enqueued")
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
class Refresh < ApplicationRecord
  after_create :invalidate_previous
  ENQUEUED = "enqueued"
  RUNNING = "running"
  COMPLETED = "completed"
  FAILED = 'failed"'
  belongs_to :score
  delegate :product, to: :score
  delegate :last_successful, to: :score
  default_scope { order(created_at: :desc) }

  def duration
    self.updated_at - self.created_at
  end

  def product_name
    self.product.product_name
  end

  def invalidate_previous
    # Refresh.where.not(id: self.id).where(score: self.score.id, status: [:enqueued, :running]).update_all(status: :failed)
  end
end
