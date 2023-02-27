# == Schema Information
#
# Table name: email_signatures
#
#  id         :bigint           not null, primary key
#  user_id    :bigint           not null
#  content    :json
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
class EmailSignature < ApplicationRecord
  belongs_to :user

  validates :user_id, presence: true, uniqueness: true

  def formatted_content
    WysiwygFormatter.new(content).to_html
  end
end
