require 'rails_helper'

RSpec.describe Providers::Hubspot::GroupToCompany do
  let(:group) do
    {
      activation_rate: 0.2,
      adoption_rate_recent: 0.5,
      id: 1,
      score: 50
    }
  end
  let(:hubspot_id) { 123 }
  let(:score_name) { 'All Users' }

  describe '.call' do
    subject do
      described_class.new(group: group, hubspot_id: hubspot_id, score_name: score_name).call
    end

    it 'adds objectId to the response' do
      expect(subject[:objectId]).to eq hubspot_id
    end

    it 'adds the score to the response' do
      expect(subject[:properties])
        .to match(a_hash_including(name: :sherlock_all_users_engagement_score, value: group[:score]))
    end

    it 'adds activation to the response' do
      expect(subject[:properties])
        .to match(
          a_hash_including(name: :sherlock_all_users_activation_rate, value: group[:activation_rate])
        )
    end

    it 'adds adoption to the response' do
      expect(subject[:properties])
        .to match(
          a_hash_including(name: :sherlock_all_users_adoption_rate, value: group[:adoption_rate_recent])
        )
    end
  end
end
