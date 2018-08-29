FactoryBot.define do
  factory :product do
    account
    km_product_id 1
    km_auth_token { SecureRandom.uuid.delete('-') }
    km_key { SecureRandom.uuid.delete('-') }
    reporting_database 'score_data_219411'
  end
end
