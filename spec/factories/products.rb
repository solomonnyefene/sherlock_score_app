FactoryBot.define do
  factory :product do
    account
    km_key { SecureRandom.uuid.delete('-') }
    reporting_database { 'score_data_9814' }
  end
end
