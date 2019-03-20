require 'rails_helper'

RSpec.describe Alerts::SenderFactory do
  describe '.create' do
    let(:product) { create(:product) }
    let(:score) { create(:score, product: product) }
    let(:credentials) { { 'access_token' => 'foo' } }
    let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack', credentials: credentials) }

    let(:alert) do
      create(
        :alert,
        name: 'Best alert',
        product: product,
        score: score,
        type: 'custom',
        scope: 'user',
        frequency: 'realtime',
        channel: channel,
        connection_authorization: connection_authorization,
        slack_channel_id: '12345',
        filter_definition: { type: 'and', operands: [{ type: 'event', event: 'visited_site' }] }
      )
    end

    subject { described_class.create(alert) }

    context 'when channel is slack' do
      let(:channel) { 'slack' }

      it 'is a slack sender' do
        expect(subject).to be_a Alerts::SlackSender
        expect(subject.instance_variable_get(:@api).credentials).to eq credentials
        expect(subject.instance_variable_get(:@channel)).to eq '12345'
      end
    end
  end
end
