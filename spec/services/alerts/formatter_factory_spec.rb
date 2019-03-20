require 'rails_helper'

RSpec.describe Alerts::FormatterFactory do
  describe '.create' do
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
        frequency: frequency,
        channel: channel,
        connection_authorization: connection_authorization,
        slack_channel_id: '12345',
        filter_definition: { type: 'and', operands: [{ type: 'event', event: 'visited_site' }] }
      )
    end

    subject { described_class.create(alert) }

    context 'when channel is slack' do
      let(:channel) { 'slack' }

      context 'when frequency is realtime' do
        let(:frequency) { 'realtime' }

        it 'is a realtime formatter' do
          expect(subject).to be_a Alerts::SlackRealtimeFormatter
        end
      end

      context 'when frequency is daily' do
        let(:frequency) { 'daily' }

        it 'is a daily summary formatter' do
          expect(subject).to be_a Alerts::SlackDailyFormatter
        end
      end
    end
  end
end
