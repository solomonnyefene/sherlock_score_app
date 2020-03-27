class EmailSignature < ApplicationRecord
  belongs_to :user

  validates :user_id, presence: true, uniqueness: true

  def formatted_content
    WysiwygFormatter.new(content).to_html
  end
end
