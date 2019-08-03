require 'rails_helper'

RSpec.describe Providers::Hubspot::UserToContact do
  let(:score_name) { 'All Users' }
  let(:user) do
    {
      activation_rate: 0.2,
      adoption_rate_recent: 0.5,
      email: 'test@example.com',
      score: 0.5,
    }
  end

  describe '.call' do
    subject { described_class.new(score_name: score_name, user: user).call }

    it 'adds the email to the response' do
      expect(subject[:email]).to eq user[:email]
    end

    it 'adds the score to the response' do
      expect(subject[:properties])
        .to match(a_hash_including(
                    property: "sherlock_allusers_score",
                    value: (user[:score] * 100).round(1)
                  ))
    end

    it 'adds activation to the response' do
      expect(subject[:properties])
        .to match(
          a_hash_including(
            property: "sherlock_allusers_activation",
            value: (user[:activation_rate] * 100).round(1)
          )
        )
    end

    it 'adds adoption to the response' do
      expect(subject[:properties])
        .to match(
          a_hash_including(
            property: "sherlock_allusers_adoption_recent",
            value: (user[:adoption_rate_recent] * 100).round(1)
          )
        )
    end
  end
end
