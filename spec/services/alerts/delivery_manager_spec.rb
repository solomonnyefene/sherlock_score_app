# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Alerts::DeliveryManager do
  let(:formatter) {}
  let(:manager) do
    described_class.new(alert, connection, frequency, formatter, sender)
  end
  let(:sender) {}

  describe '#deliver' do
    subject { manager.deliver }

    describe 'when there are no alerts to send' do
      let(:alert) { double :alert, product: double, score: double }
      let(:frequency) { double :frequency, deliver?: false }

      it { expect(subject).to eq 0 }
    end

    describe 'when a user matches the alert' do
      let!(:user) { fixtures.user('1', subject_id) }
      let(:subject_id) { 1 }
      let(:alert) do
        create :alert,
               channel: 'slack',
               connection_authorization: connection_authorization,
               frequency: 'realtime',
               product: product,
               scope: 'user',
               score: score,
               segment: segment
      end
      let(:connection_authorization) do
        create :connection_authorization, product: product, integration: 'slack'
      end
      let(:formatter) { Alerts::SlackFormatter.new(alert, ENV['APP_ROOT']) }
      let(:frequency) { double :frequency, deliver?: true, subjects: [subject_id] }
      let(:product) { create :product }
      let(:score) { create :score, product: product }
      let(:sender) { double :sender, send_message: double }
      let(:segment) { create :segment, product: product, score: score }

      it 'sends 1 alert' do
        expect(subject).to eq 1
      end
    end

    describe 'when a group matches the alert' do
      let!(:group) { fixtures.group('1', subject_id) }
      let(:subject_id) { 1 }
      let(:alert) do
        create :alert,
               channel: 'slack',
               connection_authorization: connection_authorization,
               custom_filter: {
                 operands: [{ type: 'event', event: 'visited_site' }],
                 type: 'and'
               },
               frequency: 'realtime',
               product: product,
               scope: 'account',
               score: score,
               type: 'custom'
      end
      let(:connection_authorization) do
        create :connection_authorization, product: product, integration: 'slack'
      end
      let(:formatter) { Alerts::SlackFormatter.new(alert, ENV['APP_ROOT']) }
      let(:frequency) { double :frequency, deliver?: true, subjects: [subject_id] }
      let(:product) { create :product }
      let(:score) { create :score, product: product }
      let!(:sender) { double :sender, send_message: double }

      it 'sends 1 alert' do
        expect(subject).to eq 1
      end
    end
  end
end
