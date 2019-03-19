require 'rails_helper'

RSpec.describe Alerts::FormatterFactory do
  describe '.create' do
    subject { described_class.create(channel, frequency) }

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
          expect(subject).to be_a Alerts::SlackDailySummaryFormatter
        end
      end

      context 'when frequency is something unsupported' do
        let(:frequency) { 'foo' }

        it 'is an error' do
          expect { subject }.to raise_error RuntimeError, 'no formatter for channel="slack" and frequency="foo"'
        end
      end
    end

    context 'when channel is something unsupported' do
      let(:channel) { 'foo' }
      let(:frequency) { 'realtime' }

      it 'is an error' do
        expect { subject }.to raise_error RuntimeError, 'no formatter for channel="foo" and frequency="realtime"'
      end
    end
  end
end
