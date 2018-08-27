require 'rails_helper'

RSpec.describe '/app/products/' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let!(:score) do
    seed_event(id: 1, name: 'visited site')
    create(:score, product: product)
  end

  context 'when signed in' do
    before do
      sign_in(user)
    end

    context ':id/scores' do
      it 'renders scores' do
        get "/app/products/#{product.id}/scores"

        expect(response.status).to eq(200)
        expect(json[0].keys).to include(*%i[
          id product_id name config lookback status
        ])
      end
    end

    context ':id/events' do
      it 'renders events' do
        get "/app/products/#{product.id}/events"

        expect(response.status).to eq(200)
        expect(json[0].keys).to include(*%i[id name])
      end
    end
  end

  context 'when not signed in' do
    context ':id/scores' do
      it 'renders an error' do
        get "/app/products/#{product.id}/scores"

        expect(response.status).to eq(401)
      end
    end

    context ':id/events' do
      it 'renders an error' do
        get "/app/products/#{product.id}/events"

        expect(response.status).to eq(401)
      end
    end
  end
end

