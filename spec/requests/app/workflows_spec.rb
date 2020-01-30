require 'rails_helper'

RSpec.describe 'Workflows' do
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

    describe 'GET app/products/{productId}/workflows' do
      let!(:alert) do
        create :alert,
               product: product,
               score: score,
               scope: scope,
               segment: segment
      end
      let!(:target) do
        create(
          :target,
          alert: alert,
          connection_authorization: connection_authorization
        )
      end
      let(:url) { "/app/products/#{product.id}/workflows" }

      before { get url }

      it 'renders a 200' do
        expect(response.status).to eq(200)
      end

      describe 'the returned keys' do
        subject { json[0].keys }

        it { should include :action }
        it { should include :channel }
        it { should include :filter_type }
        it { should include :frequency }
        it { should include :id }
        it { should include :live }
        it { should include :name }
        it { should include :score_name }
      end
    end

    describe 'GET app/products/{productId}/workflows/{workflowId}' do
      let!(:target) do
        create(
          :target,
          alert: alert,
          connection_authorization: connection_authorization
        )
      end
      let(:alert) do
        create :alert,
               product: product,
               score: score,
               scope: scope,
               segment: segment
      end
      let(:url) { "/app/products/#{product.id}/workflows/#{alert.id}" }

      before { get url }

      it 'renders a 200' do
        expect(response.status).to eq(200)
      end

      describe 'the :alert keys' do
        subject { json[:alert].keys }

        it { should include :activation_filter }
        it { should include :activation_id }
        it { should include :custom_filter }
        it { should include :display_traits }
        it { should include :filter_type }
        it { should include :frequency }
        it { should include :id }
        it { should include :live }
        it { should include :name }
        it { should include :new_user_action }
        it { should include :product_id }
        it { should include :scope }
        it { should include :score_filter }
        it { should include :score_id }
        it { should include :segment_id }
      end

      describe 'the :target keys' do
        subject { json[:target].keys }

        it { should include :connection_authorization_id }
        it { should include :detail }
        it { should include :name }
      end
    end

    describe 'POST app/products/{productId}/workflows' do
      let(:default_params) do
        {
          workflow: {
            alert: {
              filter_type: 'segment',
              frequency: 'realtime',
              name: 'Best alert',
              scope: 'user',
              score_id: score.id,
              segment_id: segment.id
            },
            target: {
              connection_authorization_id: connection_authorization.id,
              detail: {
                channel_id: '12345',
              },
              name: 'slack'
            }
          }
        }
      end
      let(:params) { default_params }
      let(:url) { "/app/products/#{product.id}/workflows" }

      before { post url, params: params }

      it 'renders a 201' do
        expect(response.status).to eq(201)
      end

      it 'creates an Alert' do
        expect(Alert.count).to eq 1
      end

      it 'creates a Target' do
        expect(Target.count).to eq 1
      end

      describe 'with an invalid `alert` payload' do
        let(:params) do
          default_params.deep_merge({ workflow: { alert: { name: '' } } })
        end

        it 'renders a 400 status code' do
          expect(response.status).to eq(400)
        end

        it 'renders the error message' do
          expect(json)
            .to match(hash_including(messages: ["Name can't be blank"]))
        end
      end
    end

    describe 'PATCH app/products/{productId}/workflows/{workflowId}' do
      let!(:target) do
        create :target, alert: alert, connection_authorization: connection_authorization
      end
      let(:alert) do
        create :alert,
               product: product,
               score: score,
               scope: scope,
               segment: segment
      end
      let(:connection_authorization) do
        create(:connection_authorization, product: product)
      end
      let(:default_params) do
        {
          workflow: {
            alert: {
              filter_type: 'segment',
              frequency: 'realtime',
              name: 'Updated Name',
              scope: 'user',
              score_id: score.id,
              segment_id: segment.id
            },
            target: {
              detail: {
                task_name: 'Do this',
              }
            }
          }
        }
      end
      let(:params) { default_params }
      let(:url) { "/app/products/#{product.id}/workflows/#{alert.id}" }

      before { patch url, params: params }

      it 'renders a 200' do
        expect(response.status).to eq(200)
      end

      it 'updates the Alert' do
        expect(alert.reload.name).to eq 'Updated Name'
      end

      it 'updates the Target' do
        expect(target.reload.detail['task_name']).to eq 'Do this'
      end

      describe 'with an invalid `alert` payload' do
        let(:params) do
          default_params.deep_merge({ workflow: { alert: { name: '' } } })
        end

        it 'renders a 400 status code' do
          expect(response.status).to eq(400)
        end

        it 'renders the error message' do
          expect(json)
            .to match(hash_including(messages: ["Name can't be blank"]))
        end
      end
    end

    describe 'DELETE app/products/{productId}/workflows/{workflowId}' do
      let!(:target) do
        create(
          :target,
          alert: alert,
          connection_authorization: connection_authorization
        )
      end
      let(:alert) do
        create :alert,
               product: product,
               score: score,
               scope: scope,
               segment: segment
      end
      let(:url) { "/app/products/#{product.id}/workflows/#{alert.id}" }

      before { delete url }

      it 'renders a 204' do
        expect(response.status).to eq(204)
      end

      it 'deletes the target' do
        expect(Target.exists?(target.id)).to be false
      end

      it 'deletes the alert' do
        expect(Alert.exists?(alert.id)).to be false
      end
    end
  end
end
