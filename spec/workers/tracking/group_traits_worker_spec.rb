require 'rails_helper'

RSpec.describe Tracking::GroupTraitsWorker do
  describe '#perform' do
    describe 'when the product is connected to Intercom' do
      let!(:product) do
        build_stubbed(
          :product,
          connection_authorizations: [intercom]
        )
      end
      let(:account) do
        build_stubbed(
          :account,
          products: [product],
          subscription: subscription,
          users: [user]
        )
      end
      let!(:account_limit) { build_stubbed(:account_limit, account: account) }
      let(:intercom) { build_stubbed :connection_authorization, integration: :intercom }
      let(:subscription) { build_stubbed :subscription }
      let(:tracker) { double group_call: true, group_requests: true }
      let(:user) { build_stubbed :user }

      before do
        stub_const('InternalSegmentTracker', tracker)
        allow(Account)
          .to receive(:active)
          .and_return(double(find_in_batches: [[account]]))
        allow_any_instance_of(described_class).to receive(:update_stripe)
        described_class.new.perform
      end

      xit 'adds the Intercom connection as a group trait' do
        expect(tracker)
          .to have_received(:group_call)
          .with(
            user.email,
            product.id,
            {
              'Active alerts' => 0,
              'Active connections' => 0,
              'Connection-Appcues' => false,
              'Connection-Hubspot' => false,
              'Connection-Intercom' => true,
              'Connection-Salesforce' => false,
              'Connection-Segment' => false,
              'Connection-Slack' => false,
              'MTU Limit' => 500,
              'MTUs' => 0
            }
          )
      end
    end
  end
end
