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
    it { expect(subject).to validate_inclusion_of(:integration).in_array(Connection::VALID_INTEGRATIONS) }
  end

  context 'scopes' do
    describe '.active' do
      before { seed_event(name: 'visited site') }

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
  end
end
