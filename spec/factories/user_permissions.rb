# == Schema Information
#
# Table name: user_permissions
#
#  id            :bigint           not null, primary key
#  subject_class :string(255)
#  action        :string(255)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#
FactoryBot.define do
  factory :user_permission do
    subject_class { "MyString" }
    action { "MyString" }
  end
end
