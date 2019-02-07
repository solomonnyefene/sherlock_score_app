require 'rails_helper'

RSpec.describe '/app/scores/:score_id/activations' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }

  let!(:visited_site) { fixtures.event('visited site', 1) }
  let!(:ran_report) { fixtures.event('ran report', 2) }

  let!(:user) { create(:user, :registered) }
  let!(:score) { create(:score, product: user.products.first) }

  let(:step1) { {type: 'event', event: visited_site.name} }
  let(:step2) { {type: 'event', event: ran_report.name} }

  let!(:activation) { create(:activation, score: score, scope: 'user', steps: [step1, step2]) }

  let(:prefix) { "/app/scores/#{score.id}" }

  context 'when signed in' do
    before { sign_in(user) }

    context 'index' do
      it 'renders' do
        get "#{prefix}/activations"

        expect(response.status).to eq 200
        expect(json).to_not be_empty
        expect(json[0].keys).to eq %i[id score_id scope steps]
      end
    end

    context 'create' do
      it 'renders' do
        post "/#{prefix}/activations", params: { scope: 'account', steps: [step1] }

        expect(response.status).to eq 200
        expect(Activation.find_by(id: json[:id])).to_not be_nil
      end

      context 'when steps are empty' do
        it 'is a bad request' do
          post "/#{prefix}/activations", params: { scope: 'account', steps: [] }

          expect(response.status).to eq 400
          expect(json).to eq(status: 400, messages: ['Steps must be a non-empty array of filters'])
        end
      end

      context 'when an activation already exists with the (score_id, scope)' do
        it 'is a bad request' do
          post "/#{prefix}/activations", params: { scope: 'user', steps: [step1] }

          expect(response.status).to eq 400
          expect(json).to eq(status: 400, messages: ['The record is not unique'])
        end
      end
    end

    context 'update' do
      it 'renders' do
        put "/#{prefix}/activations/#{activation.id}", params: { steps: [step2] }

        expect(response.status).to eq 200
        expect(activation.reload.steps.map(&:symbolize_keys)).to eq [step2]
      end
    end

    context 'delete' do
      it 'renders' do
        delete "/#{prefix}/activations/#{activation.id}"

        expect(response.status).to eq 200
        expect { activation.reload }.to raise_error ActiveRecord::RecordNotFound
      end
    end
  end

  context 'when not signed in' do
    context 'index' do
      it 'renders an error' do
        get "/#{prefix}/activations"

        expect(response.status).to eq 401
      end
    end
  end
end
