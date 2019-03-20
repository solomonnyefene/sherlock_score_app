require 'rails_helper'

class MockResponse
  attr_reader :body

  def initialize(success, body)
    @success = success
    @body = body
  end

  def success?
    @success
  end
end

RSpec.describe Alerts::SlackSender do
  describe '#send_messages' do
    let(:api) { double(:api) }

    let(:channel) { '12345' }

    let(:sender) { described_class.new(api, channel) }

    subject { sender.send_messages(messages) }

    context 'when there are no messages to send' do
      let(:messages) { [] }

      before { expect(api).to_not receive(:send_message) }

      it 'does not send messages' do
        subject
      end
    end

    let(:success_response) { MockResponse.new(true, {ok: true})}
    let(:error_response) { MockResponse.new(true, {ok: false})}

    context 'when there is a message to send' do
      let(:messages) { [{text: 'Test message'}] }

      before do
        expect(api).to receive(:send_message).with(
          channel: '12345',
          text: 'Test message'
        ).and_return(response)
      end

      context 'when the request succeeds' do
        let(:response) { success_response }

        it 'sends the message' do
          subject
        end
      end

      context 'when the request fails' do
        let(:response) { error_response }

        it 'raises an error' do
          expect { subject }.to raise_error RuntimeError, 'failed to send message to Slack: {"ok":false}'
        end
      end
    end

    context 'when the message has attachments' do
      let(:messages) { [{text: 'Test message', attachments: [{text: 'A1'}]}] }

      before do
        expect(api).to receive(:send_message).with(
          channel: '12345',
          text: 'Test message',
          attachments: '[{"text":"A1"}]'
        ).and_return(success_response)
      end

      it 'sends the message, adding attachments as a JSON string' do
        subject
      end
    end
  end
end
