require 'rails_helper'

RSpec.describe 'Connection Authorizations' do
  let!(:user) { create :user, :registered }
  let!(:connection_authorization) do
    create(:connection_authorization, product: product, integration: 'slack')
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }

  before { sign_in(user) }

  describe 'DELETE' do
    let(:url) do
      "/products/#{product.id}/connection_authorizations/#{connection_authorization.id}"
    end

    before { delete url }

    it 'deletes the connection authorization' do
      expect(ConnectionAuthorization.exists?(connection_authorization.id))
        .to eq false
    end

    it 'returns a 204 status' do
      expect(response.status).to eq 204
    end
  end

  describe 'PUT /app/connection_authorizations/:id' do
    let(:params) do
      {
        metadata: {
          write_key: '123'
        }
      }
    end
    let(:url) { "/app/connection_authorizations/#{connection_authorization.id}" }

    before { put url, params: params }

    xit 'returns successfully' do
      expect(response.status).to eq 200
    end

    xit 'returns the updated resource' do
      expect(json[:metadata]).to match(a_hash_including(write_key: '123'))
    end
  end
end
