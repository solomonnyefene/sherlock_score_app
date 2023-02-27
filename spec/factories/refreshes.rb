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
FactoryBot.define do
  factory :refresh do
    score_id { 1 }
    duration { 1 }
    status { "MyString" }
  end
end
