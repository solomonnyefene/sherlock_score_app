# == Schema Information
#
# Table name: connection_authorizations
#
#  id          :bigint           not null, primary key
#  product_id  :integer          not null
#  credentials :json
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  integration :string(255)      not null
#  user_id     :string(255)      not null
#  metadata    :json
#
FactoryBot.define do
  factory :connection_authorization do
    product
    user
    credentials { {} }
    integration { 'slack' }
  end
end
