require 'rails_helper'

RSpec.describe AlertSubjects do
  let(:alert) do
    create :alert,
           display_traits: display_traits,
           filter_type: 'score',
           product: score.product,
           score: score,
           score_filter: score_filter
  end
  let(:display_traits) { nil }
  let(:score) { create :score }
  let(:score_filter) do
    {
      comparisonMode: 'greater_than',
      comparisonString: '10',
      type: 'score',
      score_id: score.id
    }
  end
  let(:trait) { fixtures.user_trait('foo') }
  let(:instance) { described_class.new(alert: alert) }

  describe '#all' do
    subject { instance.all }

    it 'returns a list of users that match the alert' do
      expect(subject.count).to eq 3
    end

    it 'includes the default display traits' do
      expect(subject.first).to eq(
        {
          display_name: 'Example user 1',
          email: 'abc@example.com',
          group_name: 'Example account',
          group_url: "http://localhost:3000/scores/#{score.id}/accounts/2",
          id: 1,
          score: 0.235,
          score_change: 0.111,
          url: "http://localhost:3000/scores/#{score.id}/users/1"
        }
      )
    end

    describe 'with custom display traits' do
      let(:display_traits) { ["user_trait_#{trait.id}"] }

      it 'includes the default display traits' do
        expect(subject.first).to eq(
          {
            display_name: 'Example user 1',
            foo: 'Unknown',
            group_url: "http://localhost:3000/scores/#{score.id}/accounts/2",
            id: 1,
            score_change: 0.111,
            url: "http://localhost:3000/scores/#{score.id}/users/1"
          }
        )
      end
    end
  end
end
