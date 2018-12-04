require 'rails_helper'

RSpec.describe Slackbot::IncomingMessage::Webhook do
  let(:payload) { 'foo' }
  let(:event) { 'bar' }

  subject { described_class.new(payload: payload, event: event) }

  it_behaves_like :incoming_messages

  describe 'validations' do
    it 'can be valid' do
      instance = described_class.new(
        payload: { foo: 'bar' }.to_json,
        event: 'foobar',
        team_id: '123abc',
        response_url: 'https://www.example.com',
      )

      expect(instance.valid?).to eq true
    end

    it 'expects command to be defined' do
      instance = described_class.new(payload: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Payload can't be blank"
    end

    it 'expects text to be defined' do
      instance = described_class.new(event: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Event can't be blank"
    end
  end

  describe '#payload' do
    it 'returns the provided payload' do
      expect(subject.payload).to eq payload
    end
  end

  describe '#event' do
    it 'returns the provided event' do
      expect(subject.event).to eq event
    end
  end
end
