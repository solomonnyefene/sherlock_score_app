require 'rails_helper'

RSpec.describe SegmentsController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }
  let!(:product) { create(:product) }

  context '#index' do
    subject { get "/products/#{product.id}/segments", as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context 'when unauthorized' do
          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context 'when authorized' do
          let(:user) { create(:user, :registered) }
          let(:product) { user.products.first }
          let(:km_id) { product.km_product_id }
          let(:car_response) { { status: status, payload: to_jwt(payload) } }
          let(:endpoint) do
            "#{ENV['CORE_APP_RAILS_URI']}/app/score_app/products/#{km_id}/segments"
          end

          context 'when the request to Kissmetrics is successful' do
            let(:status) { 200 }
            let(:payload) do
              {
                iss: ENV['JWT_INCOMING_ISSUERS'],
                aud: ENV['JWT_INCOMING_AUDIENCE'],
                segments: [
                  { id: 1 }
                ]
              }
            end

            before :each do
              stub_request(:get, endpoint).to_return(
                status: status,
                body: car_response.to_json
              )
            end

            it 'returns the segments as json' do
              subject

              expect(json).to eq([
                { id: 1 }
              ])
            end
          end

          context 'when the request to Kissmetrics is unsuccessful' do
            let(:status) { 500 }
            let(:payload) do
              {
                iss: ENV['JWT_INCOMING_ISSUERS'],
                aud: ENV['JWT_INCOMING_AUDIENCE'],
                status: status,
                messages: ['Some error message from Kissmetrics']
              }
            end

            before :each do
              stub_request(:get, endpoint).to_return(
                status: status,
                body: car_response.to_json
              )
            end

            it 'returns a 500 Internal Server Error' do
              subject

              expect(json).to eq(
                status: 500,
                messages: ['There was an error fetching your segments.']
              )
            end
          end
        end
      end
    end
  end
end
