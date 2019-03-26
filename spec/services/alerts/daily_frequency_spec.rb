require 'rails_helper'

RSpec.describe Alerts::DailyFrequency do
  let(:product) { create(:product, timezone: timezone) }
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
      frequency: 'daily',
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

  let(:now) { 1_553_400_000 } # 2019-03-24T04:00:00Z

  let(:timezone) { 'UTC' }

  let(:frequency) { described_class.new(alert, connection, Time.at(now)) }

  describe '#deliver?' do
    subject { frequency.deliver? }

    let(:eight_hours_earlier) { now - 8.hours }
    let(:twenty_hours_earlier) { now - 20.hours }

    context 'when the timezone is UTC' do
      # do not deliver, since it's 4am in UTC

      context 'when the message has never been delivered' do
        it 'is false' do
          expect(subject).to be false
        end
      end

      context 'when the message was delivered 8 hours earlier' do
        let(:delivered_at) { eight_hours_earlier }

        it 'is false' do
          expect(subject).to be false
        end
      end

      context 'when the message was delivered 20 hours earlier' do
        let(:delivered_at) { twenty_hours_earlier }

        it 'is false' do
          expect(subject).to be false
        end
      end
    end

    context 'when the timezone is US/Pacific' do
      # deliver since it's 9pm, but only if there hasn't been a delivery today already

      let(:timezone) { 'US/Pacific' }

      context 'when the message has never been delivered' do
        it 'is true' do
          expect(subject).to be true
        end
      end

      context 'when the message was delivered 8 hours earlier' do
        let(:delivered_at) { eight_hours_earlier }

        it 'is false' do
          expect(subject).to be false
        end
      end

      context 'when the message was delivered 20 hours earlier' do
        let(:delivered_at) { twenty_hours_earlier }

        it 'is false' do
          expect(subject).to be false
        end
      end
    end

    context 'when the timezone is Australia/Brisbane' do
      # deliver since it's 2pm, but only if there hasn't been a delivery today already

      let(:timezone) { 'Australia/Brisbane' }

      context 'when the message has never been delivered' do
        it 'is true' do
          expect(subject).to be true
        end
      end

      context 'when the message was delivered 8 hours earlier' do
        let(:delivered_at) { eight_hours_earlier }

        it 'is false' do
          expect(subject).to be false
        end
      end

      context 'when the message was delivered 20 hours earlier' do
        let(:delivered_at) { twenty_hours_earlier }

        it 'is true' do
          # deliver, since 20 hours earlier was yesterday
          expect(subject).to be true
        end
      end
    end
  end
end
