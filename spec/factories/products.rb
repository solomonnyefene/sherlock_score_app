# == Schema Information
#
# Table name: products
#
#  id                           :bigint           not null, primary key
#  account_id                   :bigint           not null
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  reporting_database           :string(255)
#  km_key                       :string(255)
#  timezone                     :string(255)      default("UTC"), not null
#  name                         :string(255)
#  account_id_mapping           :string(255)
#  account_display_name_mapping :string(255)
#  owner_name_trait             :string(255)      default("owner_name")
#  owner_email_trait            :string(255)      default("owner_email")
#  set_owner_manually           :boolean          default(FALSE)
#  apply_account_owner          :boolean          default(FALSE)
#  prev_owner_name_trait        :string(255)
#  prev_owner_email_trait       :string(255)
#
FactoryBot.define do
  factory :product do
    account
    km_key { SecureRandom.uuid.delete('-') }
    reporting_database { 'score_data_9814' }
  end
end
