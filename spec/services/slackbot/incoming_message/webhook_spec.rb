require 'rails_helper'

RSpec.describe Slackbot::IncomingMessage::Webhook do
  let(:payload) { 'foo' }
  let(:event) { 'bar' }
  let(:callback_id) { 'abc123' }

  subject do
    described_class.new(payload: payload, event: event, callback_id: callback_id)
  end

  it_behaves_like :incoming_messages

  describe 'validations' do
    it 'can be valid' do
      instance = described_class.new(
        payload: { foo: 'bar' }.to_json,
        event: 'foobar',
        team_id: '123abc',
        callback_id: callback_id,
        response_url: 'https://www.example.com',
      )

      expect(instance.valid?).to eq true
    end

    it 'expects payload to be defined' do
      instance = described_class.new(payload: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Payload can't be blank"
    end

    # it 'expects event to be defined' do
    #   instance = described_class.new(event: nil)

    #   expect(instance.valid?).to eq false
    #   expect(instance.errors.full_messages).to include "Event can't be blank"
    # end

    it 'expects callback ID to be defined' do
      instance = described_class.new(callback_id: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Callback can't be blank"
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

  describe '#callback_id' do
    it 'returns the provided event' do
      expect(subject.callback_id).to eq callback_id
    end
  end
end
