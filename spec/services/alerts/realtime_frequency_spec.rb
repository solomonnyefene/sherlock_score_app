require 'rails_helper'

RSpec.describe Alerts::RealtimeFrequency do
  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack') }

  let(:alert) do
    create(
      :alert,
      name: 'Best alert',
      product: product,
      score: score,
      type: 'custom',
      scope: 'user',
      frequency: 'realtime',
      channel: 'slack',
      connection_authorization: connection_authorization,
      slack_channel_id: '12345',
      filter_definition: { type: 'and', operands: [{ type: 'event', event: 'visited_site' }] },
      refreshed_at: refreshed_at.nil? ? nil : Time.at(refreshed_at),
      delivered_at: delivered_at.nil? ? nil : Time.at(delivered_at)
    )
  end

  let(:refreshed_at) { nil }
  let(:delivered_at) { nil }

  let(:now) { 1_500_000_000 }

  let(:frequency) { described_class.new(alert, connection, Time.at(now)) }

  describe '#deliver?' do
    subject { frequency.deliver? }

    it 'is always true' do
      expect(subject).to be true
    end
  end

  describe '#subjects' do
    let(:start_timestamp) { 1_400_000_000 }

    subject { frequency.subjects }

    let(:other_alert) { alert.id + 1 }

    before do
      fixtures.insert(:alert_history,
        # excluded (because it's history for another alert):
        {alert_id: other_alert, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, subject_id: 1},
        {alert_id: other_alert, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, subject_id: 2},
        {alert_id: other_alert, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :exit, subject_id: 3},

        # excluded (because the range does not fully overlap):
        {alert_id: alert.id, start_timestamp: 1_350_000_000, end_timestamp: 1_450_000_000, event: :exit, subject_id: 1},
        {alert_id: alert.id, start_timestamp: 1_450_000_000, end_timestamp: 1_550_000_000, event: :entry, subject_id: 2},

        # included (single events)
        {alert_id: alert.id, start_timestamp: 1_401_000_000, end_timestamp: 1_500_000_000, event: :entry, subject_id: 10},
        {alert_id: alert.id, start_timestamp: 1_401_000_000, end_timestamp: 1_500_000_000, event: :exit, subject_id: 20},

        # included (two events):
        {alert_id: alert.id, start_timestamp: 1_402_000_000, end_timestamp: 1_403_000_000, event: :entry, subject_id: 30},
        {alert_id: alert.id, start_timestamp: 1_403_000_000, end_timestamp: 1_404_000_000, event: :exit, subject_id: 30},
        {alert_id: alert.id, start_timestamp: 1_405_000_000, end_timestamp: 1_406_000_000, event: :exit, subject_id: 40},
        {alert_id: alert.id, start_timestamp: 1_406_000_000, end_timestamp: 1_407_000_000, event: :entry, subject_id: 40},

        # included (three events):
        {alert_id: alert.id, start_timestamp: 1_407_000_000, end_timestamp: 1_408_000_000, event: :entry, subject_id: 50},
        {alert_id: alert.id, start_timestamp: 1_408_000_000, end_timestamp: 1_409_000_000, event: :exit, subject_id: 50},
        {alert_id: alert.id, start_timestamp: 1_409_000_000, end_timestamp: 1_410_000_000, event: :entry, subject_id: 50},
        {alert_id: alert.id, start_timestamp: 1_410_000_000, end_timestamp: 1_411_000_000, event: :exit, subject_id: 60},
        {alert_id: alert.id, start_timestamp: 1_411_000_000, end_timestamp: 1_412_000_000, event: :entry, subject_id: 60},
        {alert_id: alert.id, start_timestamp: 1_412_000_000, end_timestamp: 1_413_000_000, event: :exit, subject_id: 60},

        # included (four events):
        {alert_id: alert.id, start_timestamp: 1_413_000_000, end_timestamp: 1_414_000_000, event: :entry, subject_id: 70},
        {alert_id: alert.id, start_timestamp: 1_414_000_000, end_timestamp: 1_415_000_000, event: :exit, subject_id: 70},
        {alert_id: alert.id, start_timestamp: 1_415_000_000, end_timestamp: 1_416_000_000, event: :entry, subject_id: 70},
        {alert_id: alert.id, start_timestamp: 1_416_000_000, end_timestamp: 1_417_000_000, event: :exit, subject_id: 70},

        {alert_id: alert.id, start_timestamp: 1_417_000_000, end_timestamp: 1_418_000_000, event: :exit, subject_id: 80},
        {alert_id: alert.id, start_timestamp: 1_418_000_000, end_timestamp: 1_419_000_000, event: :entry, subject_id: 80},
        {alert_id: alert.id, start_timestamp: 1_419_000_000, end_timestamp: 1_420_000_000, event: :exit, subject_id: 80},
        {alert_id: alert.id, start_timestamp: 1_420_000_000, end_timestamp: 1_421_000_000, event: :entry, subject_id: 80},
      )
    end

    context 'when alerts have not been delivered yet' do
      let(:refreshed_at) { start_timestamp }

      it 'is a list of subjects that entered since the last refresh' do
        expect(subject).to eq [10, 30, 40, 50, 60, 70, 80]
      end
    end

    context 'when alerts have been delivered' do
      let(:delivered_at) { start_timestamp }

      it 'is a list of subjects that entered since the last delivery' do
        expect(subject).to eq [10, 30, 40, 50, 60, 70, 80]
      end
    end
  end
end
