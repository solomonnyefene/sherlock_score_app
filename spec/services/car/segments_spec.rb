require 'rails_helper'

RSpec.describe Kissmetrics::CAR::Segments do
  describe '.path_for' do
    context 'when given a product' do
      let(:product) { create(:product, km_product_id: 7) }

      it 'returns the appropriate endpoint' do
        expect(described_class.path_for(product)).to eq(
          '/app/score_app/products/7/segments'
        )
      end
    end
  end

  describe '.for' do
    context 'when given a product' do
      let(:product) { create(:product, km_product_id: 7) }
      let(:endpoint) { "#{ENV['CORE_APP_RAILS_URI']}#{described_class.path_for(product)}" }
      let(:response) { { payload: to_jwt(payload) } }
      let(:payload) do
        {
          iss: ENV['JWT_INCOMING_ISSUERS'],
          aud: ENV['JWT_INCOMING_AUDIENCE'],
          segments: [{ id: 123 }]
        }
      end

      before(:each) do
        stub_request(:get, endpoint).to_return(body: response.to_json)
      end

      it 'requests the segments for that product' do
        described_class.for(product)

        expect(a_request(:get, endpoint)).to have_been_made
      end

      it 'returns the segments for that product' do
        expect(described_class.for(product).payload).to eq payload
      end
    end
  end
end
