require 'rails_helper'

RSpec.describe Tracking::TrialExpiredWorker do
  describe '#perform' do
    let(:expiry) { 1.days.from_now }
    let(:user_a) { create(:user, email: 'abc@bar.com', company: 'Company A') }
    let(:user_b) { create(:user, email: 'xyz@bar.com', company: 'Company B') }
    let(:group) { user_a.products.first.id }
    let(:group_traits) {{
      'Account Name' => 'Company A',
      'Account Status' => user_a.accounts.first.subscription.current_status
    }}
    
    def create_account_with_users
      subscription = create(:subscription, status: :trialing, trial_end: expiry)
      account = create(:account, subscription: subscription)
      create(:product, account: account)
      create(:accounts_user, account: account, user: user_a)
      create(:accounts_user, account: account, user: user_b)
    end

    before do
      allow(InternalSegmentTracker).to receive(:trial_expired)
      allow(InternalSegmentTracker).to receive(:group_call)
    end

    context 'when no trials expired yesterday' do
      before do
        create_account_with_users
        described_class.new.perform
      end

      it 'does not send events to Segment' do
        expect(InternalSegmentTracker).to_not have_received(:trial_expired)
        expect(InternalSegmentTracker).to_not have_received(:group_call)
      end
    end

    context 'when a trial expired yesterday' do
      let(:expiry) { 1.days.ago }
      
      before do
        create_account_with_users
        described_class.new.perform
      end

      it 'sends events to Segment' do
        expect(InternalSegmentTracker).to have_received(:trial_expired).with(['abc@bar.com', 'xyz@bar.com'])
        expect(InternalSegmentTracker).to have_received(:group_call).with('abc@bar.com', group, group_traits)
      end
    end

    context 'when a trial expired two days ago' do
      let(:expiry) { 2.days.ago }
      
      before do
        create_account_with_users
        described_class.new.perform
      end

      it 'does not send events to Segment' do
        expect(InternalSegmentTracker).to_not have_received(:trial_expired)
      end
    end

    context 'when multiple trials expired yesterday' do
      let(:expiry) { 1.days.ago }

      before do
        create_account_with_users
        create_account_with_users
        described_class.new.perform
      end

      it 'sends events to Segment multiple times' do
        expect(InternalSegmentTracker).to have_received(:trial_expired).twice
        expect(InternalSegmentTracker).to have_received(:group_call).twice
      end
    end
  end
end
