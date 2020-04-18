class ActivationStep < ApplicationRecord
  audited

  belongs_to :activation

  validates :filter, presence: true
  validates :activation, presence: true

  scope :active, -> { where.not(active_at: nil) }

  def active=(value)
    time = if value == "true" || value == 1
             Time.zone.now
           else
             nil
           end
    self[:active_at] = time
  end

  def active?
    active_at.present?
  end

  def description_html
    WysiwygFormatter.new(description).to_html
  end
end
