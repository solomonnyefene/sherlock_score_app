# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Alerts::DeliveryManager do
  let(:connection_authorization) do
    create :connection_authorization, product: product, integration: 'slack'
  end
  let(:formatter) {}
  let(:manager) do
    described_class.new(alert, connection, frequency, formatter, sender)
  end
  let(:sender) {}

  describe '#deliver' do
    let!(:sender) { double :sender, send_message: double }
    let(:alert) { create :alert, alert_params }
    let(:alert_params) { default_alert_params }
    let(:default_alert_params) do
      {
        channel: 'slack',
        connection_authorization: connection_authorization,
        frequency: 'realtime',
        product: product,
        score: score
      }
    end
    let(:formatter) { Alerts::SlackFormatter.new(alert, ENV['APP_ROOT']) }
    let(:frequency) { double :frequency, deliver?: true, subjects: [subject_id] }
    let(:product) { create :product }
    let(:profile) { fixtures.profile(score.id) }
    let(:score) { create :score, product: product }
    let(:subject_id) { 1 }

    subject { manager.deliver }

    describe 'when there are no alerts to send' do
      let(:alert) { double :alert, product: double, score: double }
      let(:frequency) { double :frequency, deliver?: false }

      it { expect(subject).to eq 0 }
    end

    describe 'when a user matches the alert' do
      let!(:user) { fixtures.user('1', subject_id).profiles(profile) }
      let(:alert_params) do
        default_alert_params.merge(
          scope: 'user',
          segment: segment
        )
      end
      let(:segment) { create :segment, product: product, score: score }

      it { should eq 1 }
    end

    describe 'when a group matches the alert' do
      let!(:group) { fixtures.group('1', subject_id) }
      let!(:user) do
        fixtures.user('1', subject_id).profiles(profile).group(group)
      end
      let(:alert_params) do
        default_alert_params.merge(
          custom_filter: {
            operands: [{ type: 'event', event: 'visited_site' }],
            type: 'and'
          },
          scope: 'account',
          type: 'custom'
        )
      end

      it { should eq 1 }
    end
  end
end
