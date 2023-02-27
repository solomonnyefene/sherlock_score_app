# == Schema Information
#
# Table name: score_user_permissions
#
#  id                :bigint           not null, primary key
#  score_id          :integer
#  user_id           :integer
#  no_access         :boolean          default(FALSE)
#  view_profile      :boolean          default(FALSE)
#  view_edit_profile :boolean          default(TRUE)
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#
FactoryBot.define do
  factory :score_user_permission do
    score_id { 1 }
    user_id { 1 }
    no_access { false }
    view { false }
    view_edit { false }
  end
end
