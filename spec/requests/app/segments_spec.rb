require 'rails_helper'

RSpec.describe '/app/scores/:score_id/segments/' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) do
    seed_event(id: 1, name: 'visited site')
    create(:score, product: product)
  end
  let!(:segment) do
    create(:segment, {
      created_by_user: user,
      product: product,
      score: score,
      status_changed_at: Time.now
    })
  end

  let(:update_params) do
    {
      params: {
        name: 'updated',
        filter_definition: segment.filter_definition
      }
    }
  end

  let(:create_params) do
    {
      params: {
        name: 'created_segment',
        filter_definition: segment.filter_definition
      }
    }
  end

  context 'when signed in' do
    before do
      sign_in(user)
    end

    context 'index' do
      it 'renders' do
        get "/app/scores/#{score.id}/segments"

        expect(response.status).to eq(200)
        expect(json[0].keys).to include(*%i[
          id name status default filter_definition scope product_id score_id
          created_by_user_id
        ])
      end
    end

    context 'create' do
      it 'renders' do
        post "/app/scores/#{score.id}/segments",  create_params

        expect(response.status).to eq(200)
        expect(Segment.find_by(id: json[:id])).not_to be_nil
      end
    end

    context 'update' do
      it 'renders' do
        put "/app/scores/#{score.id}/segments/#{segment.id}",  update_params

        expect(response.status).to eq(200)
        expect(segment.reload.name).to eq('updated')
      end
    end

    context 'delete' do
      it 'renders' do
        delete "/app/scores/#{score.id}/segments/#{segment.id}"

        expect(response.status).to eq(200)
        expect { segment.reload }.to raise_error ActiveRecord::RecordNotFound
      end
    end
  end

  context 'when not signed in' do
    context 'summary' do
      it 'renders an error' do
        get "/app/scores/#{score.id}/segments"

        expect(response.status).to eq(401)
      end
    end
  end
end

