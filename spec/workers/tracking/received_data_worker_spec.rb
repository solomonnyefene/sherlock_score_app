require 'rails_helper'

RSpec.describe Tracking::ReceivedDataWorker do
  let!(:account_users) do
    create(:accounts_user, account: account, user: user_a)
    create(:accounts_user, account: account, user: user_b)
  end
  let!(:product_a) { create(:product, account: account) }
  let!(:product_b) { create(:product, account: account) }
  let!(:subscription) { create :subscription, account: account }
  let(:account) { create(:account, integrated_segment: false) }
  let(:user_a) { create(:user, email: 'abc@bar.com') }
  let(:user_b) { create(:user, email: 'xyz@bar.com') }

  describe '#perform' do
    before do
      allow_any_instance_of(Product).to receive(:has_data?).and_return(has_data)

      allow(InternalSegmentTracker).to receive(:received_data)
    end

    before { described_class.new.perform }

    context 'when none of the products have data' do
      let(:has_data) { false }

      it 'does not send events to Segment' do
        expect(InternalSegmentTracker).to_not have_received(:received_data)
      end

      it 'does not update the received_data flag' do
        expect(Account.find_by(id: account.id).received_data).to be false
      end

      it 'does not update the integrated_segment flag' do
        expect(Account.find_by(id: account.id).integrated_segment).to be false
      end
    end

    context 'when all of the products have data' do
      let(:has_data) { true }

      it 'sends events to Segment' do
        expect(InternalSegmentTracker).to have_received(:received_data).with(['abc@bar.com', 'xyz@bar.com'])
      end

      it 'sets the received_data flag' do
        expect(Account.find_by(id: account.id).received_data).to be true
      end

      it 'sets the integrated_segment flag' do
        expect(Account.find_by(id: account.id).integrated_segment).to be true
      end
    end
  end
end
