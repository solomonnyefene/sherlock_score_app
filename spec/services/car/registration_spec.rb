require 'rails_helper'

RSpec.describe Kissmetrics::CAR::Registration do
  describe '.create!' do
    context 'when given a timezone' do
      let(:product) { create(:product) }
      let(:endpoint) { "#{ENV['CORE_APP_RAILS_URI']}/app/score_app/registrations" }
      let(:response) { { payload: to_jwt(payload) } }
      let(:payload) do
        {
          iss: ENV['JWT_INCOMING_ISSUERS'],
          aud: ENV['JWT_INCOMING_AUDIENCE'],
          account_id: 1,
          product_id: 1,
          token: SecureRandom.uuid.delete('-'),
          km_key: SecureRandom.uuid.delete('-')
        }
      end

      before(:each) do
        stub_request(:post, endpoint).to_return(body: response.to_json)
      end

      subject do
        described_class.create!(timezone: 'UTC')
      end

      it 'reaches out to KM to register' do
        subject

        expect(a_request(:post, endpoint)).to have_been_made
      end

      it 'returns the appropriate payload' do
        expect(subject.payload).to eq payload
      end
    end
  end
end
