require 'rails_helper'

RSpec.describe RefreshAlertWorker do
  let(:app_root) { ENV['APP_ROOT'] }

  let(:account) { create(:account) }
  let!(:subscription) { create(:subscription, account: account) }
  let(:product) { create(:product, account: account) }
  let(:score) { create(:score, name: 'My score', product: product) }
  let(:connection_authorization) { create(:connection_authorization, product: product) }

  let!(:visited_site) { fixtures.event(:visited_site) }

  let(:segment) do
    create(
      :segment,
      filter_definition: { type: 'and', operands: [{ type: 'event', event: 'visited_site' }] },
      name: 'Good segment',
      product: product,
      scope: scope,
      score: score
    )
  end

  let(:alert) do
    create(
      :alert,
      channel: 'slack',
      connection_authorization: connection_authorization,
      created_at: created_at.nil? ? nil : Time.at(created_at),
      delivered_at: delivered_at.nil? ? nil : Time.at(delivered_at),
      filter_type: 'segment',
      frequency: frequency,
      live: live,
      name: 'Best alert',
      product: product,
      refreshed_at: refreshed_at.nil? ? nil : Time.at(refreshed_at),
      scope: scope,
      score: score,
      segment: segment,
      slack_channel_id: '12345'
    )
  end
  let!(:target) do
    create :target,
           alert: alert,
           connection_authorization: connection_authorization,
           name: 'slack'
  end

  let(:frequency) { 'realtime' }

  let(:refreshed_at) { nil }
  let(:delivered_at) { nil }
  let(:created_at) { nil }

  let(:scope) { 'user' }

  let!(:alerts_refresher_class) do
    stub_const('Refreshers::Alert', double(new: alerts_refresher))
  end
  let!(:delivery_manager_class) do
    stub_const('Alerts::DeliveryManager', double(new: delivery_manager))
  end
  let!(:frequency_class) do
    stub_const('Alerts::RealtimeFrequency', double(new: realtime))
  end
  let!(:formatter_class) do
    stub_const('Alerts::HubspotTaskFormatter', double)
    stub_const('Alerts::SlackFormatter', double)
  end
  let(:alerts_refresher) { double(:alerts_refresher, refresh: true) }
  let(:delivery_manager) { double(:delivery_manager, deliver: 1) }
  let(:deliver) { true }
  let(:realtime) { double(:realtime, 'deliver?' => deliver, subjects: [1]) }

  describe '#perform' do
    let(:now) { 1_500_000_000 }
    let(:perform) { described_class.new.perform(alert.id) }

    before do
      Timecop.freeze(Time.at(now)) { perform }
    end

    describe 'when the alert is not live' do
      let(:live) { false }

      it 'is a noop' do
        expect(alerts_refresher).to_not have_received(:refresh)
      end
    end

    describe 'when the alert is live' do
      let(:live) { true }

      it 'refreshes the alerts table' do
        expect(alerts_refresher).to have_received(:refresh)
      end

      describe 'but no users match the segment' do
        let(:deliver) { false }

        it 'is a noop' do
          expect(delivery_manager).to_not have_received(:deliver)
        end

        it 'does not update the delivered_at timestamp' do
          expect(alert.reload.delivered_at).to eq nil
        end
      end

      context 'when a user matches the segment' do
        let(:deliver) { true }

        it 'sends an alert' do
          expect(delivery_manager).to have_received(:deliver)
        end

        it 'updates the delivered_at timestamp' do
          expect(alert.reload.delivered_at).to eq Time.at(now)
        end
      end
    end
  end
end
