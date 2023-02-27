# == Schema Information
#
# Table name: connections
#
#  id                          :bigint           not null, primary key
#  score_id                    :integer          not null
#  connection_authorization_id :integer          not null
#  custom_segment_id           :integer
#  config                      :json
#  active                      :boolean          default(TRUE), not null
#  default_segment             :integer
#  product_id                  :integer
#  integration                 :string(255)      not null
#
FactoryBot.define do
  factory :connection do
    product
    score
    connection_authorization
    default_segment { 1 }
    config { {} }
    active { false }
    integration { 'slack' }
  end
end
