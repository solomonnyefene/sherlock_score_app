require 'rails_helper'

RSpec.describe 'Connection Authorizations' do
  let!(:user) { create :user, :registered }
  let!(:connection_authorization) do
    create(:connection_authorization, product: product, integration: 'slack')
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  describe 'DELETE' do
    let(:url) do
      "/products/#{product.id}/connection_authorizations/#{connection_authorization.id}"
    end

    before do
      sign_in(user)
      delete url
    end

    it 'deletes the connection authorization' do
      expect(ConnectionAuthorization.exists?(connection_authorization.id))
        .to eq false
    end

    it 'returns a 204 status' do
      expect(response.status).to eq 204
    end
  end
end
