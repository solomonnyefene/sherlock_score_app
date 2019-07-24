require 'rails_helper'

RSpec.describe Providers::Hubspot::UserToContact do
  let(:user) do
    {
      activation_rate: 0.2,
      adoption_rate_recent: 0.5,
      email: 'test@example.com',
      score: 50
    }
  end

  describe '.call' do
    subject { described_class.new(user).call }

    it 'adds the email to the response' do
      expect(subject[:email]).to eq user[:email]
    end

    it 'adds the score to the response' do
      expect(subject[:properties])
        .to match(a_hash_including(property: :engagement, value: user[:score]))
    end

    it 'adds activation to the response' do
      expect(subject[:properties])
        .to match(
          a_hash_including(property: :activation, value: user[:activation_rate])
        )
    end

    it 'adds adoption to the response' do
      expect(subject[:properties])
        .to match(
          a_hash_including(property: :adoption, value: user[:adoption_rate_recent])
        )
    end
  end
end
