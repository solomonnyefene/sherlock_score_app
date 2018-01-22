require 'rails_helper'

RSpec.describe Kissmetrics::CAR::Segments do
  describe '.path_for' do
    context 'when given a KM product ID' do
      subject { described_class.path_for(km_product_id: 7) }

      it 'returns the appropriate endpoint' do
        expect(subject).to eq '/app/score_app/products/7/segments'
      end
    end

    context 'when given a KM product ID and a segment' do
      subject { described_class.path_for(km_product_id: 7, id: 1) }

      it 'returns the appropriate endpoint' do
        expect(subject).to eq '/app/score_app/products/7/segments/1'
      end
    end
  end

  describe '.all!' do
    context 'when given a product' do
      let(:product) { create(:product, km_product_id: 7) }
      let(:endpoint) { "#{ENV['CORE_APP_RAILS_URI']}#{described_class.path_for(km_product_id: product.km_product_id)}" }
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

      subject do
        described_class.all!(km_product_id: product.km_product_id)
      end

      it 'requests the segments for that product' do
        subject

        expect(a_request(:get, endpoint)).to have_been_made
      end

      it 'returns the segments for that product' do
        expect(subject.payload).to eq payload
      end
    end
  end
end
