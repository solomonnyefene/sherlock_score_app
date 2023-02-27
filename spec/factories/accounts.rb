# == Schema Information
#
# Table name: accounts
#
#  id                           :bigint           not null, primary key
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  monthly_active_users_allowed :integer          default(10000), not null
#  scoring_profiles_allowed     :integer          default(3), not null
#  seats_allowed                :integer          default(20), not null
#  custom_segments_allowed      :integer          default(10), not null
#  integrated_segment           :boolean
#  received_data                :boolean          default(FALSE), not null
#  received_data_at             :datetime
#
FactoryBot.define do
  factory :account do
  end
end
