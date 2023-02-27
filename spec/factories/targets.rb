# == Schema Information
#
# Table name: targets
#
#  id                          :bigint           not null, primary key
#  name                        :string(255)      not null
#  detail                      :json
#  alert_id                    :bigint           not null
#  connection_authorization_id :bigint
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#
FactoryBot.define do
  factory :target do
    name { :slack }
    detail { { channel_id: 1 } }
    alert
  end
end
