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
