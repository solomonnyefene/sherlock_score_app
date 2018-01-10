require 'rails_helper'

RSpec.describe Kissmetrics::CAR::Response do
  let(:response) { double(:response, status: status, body: body.to_json) }
  let(:status) { 200 }
  let(:payload) do
    {
      iss: ENV['JWT_INCOMING_ISSUERS'],
      aud: ENV['JWT_INCOMING_AUDIENCE'],
      wu: 'tang'
    }
  end
  let(:body) do
    {
      payload: to_jwt(payload)
    }
  end

  subject { described_class.new(response) }

  describe 'initialize' do
    before do
      allow(Rails.logger).to receive(:info).with(
        "Communication with core-app-rails was successful: response_status=200"
      )
    end

    it 'logs a message' do
      subject

      expect(Rails.logger).to have_received(:info).with(
        "Communication with core-app-rails was successful: response_status=200"
      )
    end
  end

  describe '#successful?' do
    context 'when status is 200' do
      let(:status) { 200 }

      it 'is true' do
        expect(subject.successful?).to eq true
      end
    end

    context 'when status is not 200' do
      let(:status) { 400 }

      it 'is false' do
        expect(subject.successful?).to eq false
      end
    end
  end

  describe '#payload' do
    it 'returns the payload of a JWT' do
      expect(subject.payload).to eq(
        iss: ENV['JWT_INCOMING_ISSUERS'],
        aud: ENV['JWT_INCOMING_AUDIENCE'],
        wu: 'tang'
      )
    end
  end

  describe '#status' do
    let(:status) { 200 }

    it 'returns the status' do
      expect(subject.status).to eq 200
    end
  end

  describe '#body' do
    let(:body) { '' }

    it 'returns the status' do
      expect(subject.body).to eq ''.to_json
    end
  end
end
