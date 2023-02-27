# == Schema Information
#
# Table name: alerts
#
#  id                          :bigint           not null, primary key
#  product_id                  :bigint           not null
#  score_id                    :bigint
#  segment_id                  :bigint
#  connection_authorization_id :bigint
#  activation_id               :bigint
#  name                        :string(255)      not null
#  live                        :boolean          default(FALSE), not null
#  filter_type                 :string           not null
#  channel                     :string           not null
#  frequency                   :string           not null
#  scope                       :string           not null
#  activation_filter           :json
#  score_filter                :json
#  custom_filter               :json
#  new_user_action             :string
#  slack_channel_id            :string(255)
#  display_traits              :json
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#  refreshed_at                :datetime
#  delivered_at                :datetime
#  intercom_tag_ids            :string(255)
#
FactoryBot.define do
  factory :alert do
    channel { 'slack' }
    filter_type { 'segment' }
    frequency { 'realtime' }
    live { false }
    name { 'Segment alert' }
    product
    scope { 'user' }
    slack_channel_id { '12345' }
  end
end
