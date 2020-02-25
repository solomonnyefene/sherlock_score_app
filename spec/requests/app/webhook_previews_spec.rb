require 'rails_helper'

RSpec.describe 'WebhookPreviews' do
  let!(:score) { create(:score, name: 'My score', product: product) }
  let(:connection_authorization) do
    create(:connection_authorization, product: product)
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:segment) { create(:segment, product: product, score: score, scope: scope) }
  let(:scope) { 'user' }
  let(:user) { create(:user, :registered) }

  describe 'when signed in' do
    before { sign_in(user) }

    describe 'POST app/products/{productId}/webhook_preview' do
      let!(:http_client) do
        allow(Faraday)
          .to receive(:post).and_return(double(body: {}, status: 200))
      end
      let(:params) do
        {
          workflow: {
            alert: {
              display_traits: ['score', 'email'],
              filter_type: 'segment',
              frequency: 'realtime',
              name: 'Best alert',
              scope: 'user',
              score_id: score.id,
              segment_id: segment.id
            },
            target: {
              detail: {
                url: 'https://localhost/example_url',
              },
              name: 'webhook'
            }
          }
        }
      end
      let(:url) { "/app/products/#{product.id}/webhook_preview" }

      before do
        Timecop.freeze
        post url, params: params
      end

      after { Timecop.return }

      it 'renders a 204' do
        expect(response.status).to eq(204)
      end

      it 'posts to the provided URL' do
        expect(Faraday)
          .to have_received(:post)
          .with(
            'https://localhost/example_url',
            {
              data: {
                display_name: 'Example user 1',
                email: 'abc@example.com',
                group_url: "http://localhost:3000/scores/#{score.id}/accounts/2",
                id: 1,
                score: 0.235,
                score_change: 0.111,
                url: "http://localhost:3000/scores/#{score.id}/users/1"
              },
              name: 'Best alert',
              occurred_at: Time.zone.now.to_i * 1000
            }
          )
      end

      describe 'when the POST fails' do
        let!(:http_client) do
          allow(Faraday)
            .to receive(:post)
            .and_return(double(body: 'URL not found', status: 404))
        end

        it 'renders a 400 status code' do
          expect(response.status).to eq(400)
        end
      end
    end
  end
end
