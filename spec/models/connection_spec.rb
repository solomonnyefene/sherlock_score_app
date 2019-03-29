require 'rails_helper'

RSpec.describe Connection, type: :model do
  context 'associations' do
    it { expect(subject).to belong_to :connection_authorization }
    it { expect(subject).to belong_to :product }
    it { expect(subject).to belong_to :score }
  end

  context 'validations' do
    it { expect(subject).to validate_presence_of :connection_authorization_id }
    it { expect(subject).to validate_presence_of :score_id }
    it { expect(subject).to validate_presence_of :product_id }
    it { expect(subject).to validate_inclusion_of(:integration).in_array(Connection::VALID_INTEGRATIONS).with_message('must be one of "appcues", "facebook", "intercom", "salesforce", "segment", "slack"') }
  end

  context 'scopes' do
    describe '.active' do
      before { fixtures.event('visited site') }

      let(:score) do
        create(:score, config: {
          lookback: 604_800_000,
          event_weights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 'visited site'
              }
            }
          ]
        })
      end

      let!(:inactive) { create(:connection, score: score, active: false) }
      let!(:active) { create(:connection, score: score, active: true) }

      subject { Connection.active }

      it 'returns only active connections' do
        expect(subject).to include active
        expect(subject).to_not include inactive
      end
    end

    describe '.connectable' do
      before { fixtures.event('visited site') }

      let(:score) do
        create(:score, config: {
          lookback: 604_800_000,
          event_weights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 'visited site'
              }
            }
          ]
        })
      end

      let!(:appcues) { create(:connection, score: score, integration: 'appcues') }
      let!(:facebook) { create(:connection, score: score, integration: 'facebook') }
      let!(:intercom) { create(:connection, score: score, integration: 'intercom') }
      let!(:salesforce) { create(:connection, score: score, integration: 'salesforce') }
      let!(:segment) { create(:connection, score: score, integration: 'segment') }
      let!(:slack) { create(:connection, score: score, integration: 'slack') }

      subject { Connection.connectable }

      it 'returns only integrations that require a connections worker' do
        expect(subject).to include appcues
        expect(subject).to include intercom
        expect(subject).to include salesforce
        expect(subject).to include segment
        expect(subject).to include slack

        expect(subject).to_not include facebook
      end
    end
  end
end
