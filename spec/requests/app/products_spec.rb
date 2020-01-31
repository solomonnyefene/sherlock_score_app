require 'rails_helper'

RSpec.describe '/app/products/' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let!(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end

  context 'when not signed in' do
    context ':id/scores' do
      it 'renders an error' do
        get "/app/products/#{product.id}/scores"

        expect(response.status).to eq(401)
      end
    end
  end
end

