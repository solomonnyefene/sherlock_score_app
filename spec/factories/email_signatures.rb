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
FactoryBot.define do
  factory :email_signature do
    content { {} }
    user
  end
end
