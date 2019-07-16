require 'rails_helper'

RSpec.describe '/app/scores/' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let!(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end

  let(:create_params) do
    {
      params: {
        name: 'created',
        config: score.config,
        lookback: 30,
        product_id: product.id
      }
    }
  end

  let(:update_params) do
    {
      params: {
        name: 'updated',
        config: score.config
      }
    }
  end

  context 'when signed in' do
    before do
      sign_in(user)
    end

    describe 'index' do
      before do
        get "/app/products/#{product.id}/scores"
      end

      it 'renders correctly' do
        expect(response.status).to eq(200)
      end

      describe 'the keys' do
        subject { json[0].keys }

        it { should include :id }
        it { should include :config }
        it { should include :lookback }
        it { should include :name }
        it { should include :product_id }
        it { should include :status }
      end
    end

    context 'show' do
      it 'renders the score' do
        get "/app/scores/#{score.id}"

        expect(response.status).to eq(200)
        expect(json.keys).to include(:id, :product_id, :name, :config, :lookback, :status)
      end
    end

    context 'update' do
      it 'renders the score' do
        put "/app/scores/#{score.id}", update_params

        expect(response.status).to eq(200)
        expect(json.keys).to include(:id, :product_id, :name, :config, :lookback, :status)
        expect(score.reload.name).to eq('updated')
      end
    end

    context 'create' do
      it 'renders the score' do
        post "/app/scores", create_params

        expect(response.status).to eq(200)
        expect(json.keys).to include(:id, :product_id, :name, :config, :lookback, :status)
        expect(Score.find_by(id: json[:id])).not_to be_nil
      end
    end

    context 'delete' do
      context 'when the user has a single score' do
        it '400s' do
          delete "/app/scores/#{score.id}"

          expect(response.status).to eq(400)
          expect(json[:messages]).to include(
            'You cannot destroy your only scoring profile'
          )
        end
      end

      context 'when the user has another score' do
        before { create(:score, product_id: score.product_id) }

        it 'deletes the score' do
          delete "/app/scores/#{score.id}"

          expect(response.status).to eq(200)
          expect(json.keys).to include(:id, :product_id, :name, :config, :lookback, :status)
          expect { score.reload }.to raise_error ActiveRecord::RecordNotFound
        end
      end
    end

    context 'update' do
    end
  end

  context 'when not signed in' do
    context ':id' do
      it 'renders an error' do
        get "/app/scores/#{score.id}"

        expect(response.status).to eq(401)
      end
    end
  end
end
