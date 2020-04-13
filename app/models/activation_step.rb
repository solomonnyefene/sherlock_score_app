class ActivationStep < ApplicationRecord
  belongs_to :activation

  validates :filter, presence: true
  validates :activation, presence: true

  def description_html
    WysiwygFormatter.new(description).to_html
  end
end
