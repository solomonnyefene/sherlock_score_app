require 'rails_helper'

RSpec.describe ScoresController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }
  let(:product) { create(:product) }

  before do
    create(:subscription, account: product.account, status: 'active')
    seed_event(id: 1, name: 'visited site')
  end

  context '#index' do
    subject { get "/products/#{product.id}/scores", as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context "when the user's account has been cancelled" do
          before(:each) do
            product.account.subscription.update(status: 'canceled')
          end

          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context "when the user's trial has expired" do
          before(:each) do
            product.account.subscription.update(
              status: 'trialing',
              trial_end: 1.day.ago
            )
          end

          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context 'when scores exist' do
          let(:product) { user.products.first }
          let!(:users_score) { create(:score, product: product) }
          let!(:another_score) { create(:score) }

          it "renders the user's scores only" do
            subject

            expect(json).to eq(
              [
                {
                  id: users_score.id,
                  product_id: product.id,
                  config: users_score.config.deep_symbolize_keys,
                  status: 'completed',
                  status_changed_at: users_score.reload.status_changed_at.iso8601
                }
              ]
            )
          end
        end
      end
    end
  end

  context '#show' do
    subject { get "/products/#{product.id}/scores/10000", as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }
        let(:product) { user.products.first }

        context "when the user's account has been cancelled" do
          before(:each) do
            product.account.subscription.update(status: 'canceled')
          end

          xit 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context "when the user's trial has expired" do
          before(:each) do
            product.account.subscription.update(
              status: 'trialing',
              trial_end: 1.day.ago
            )
          end

          xit 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context 'when the score does not exist' do
          it 'returns a 404 Not Found' do
            subject

            expect(json).to eq(status: 404, messages: ["Couldn't find Score"])
          end
        end

        context 'when the score exists' do
          subject { get "/products/#{product.id}/scores/#{score.id}" }

          context 'but does not belong to the user' do
            let(:score) { create(:score) }

            it 'returns a 404 Not Found' do
              subject

              expect(json).to eq(
                status: 404,
                messages: ["Couldn't find Score"]
              )
            end
          end

          context 'and belongs to the user' do
            let(:product) { user.products.first }
            let(:score) { create(:score, product: product) }

            it 'renders the score' do
              subject

              expect(json).to eq(
                id: score.id,
                product_id: score.product_id,
                config: score.config.deep_symbolize_keys,
                status: 'completed',
                status_changed_at: score.reload.status_changed_at.iso8601
              )
            end
          end
        end
      end
    end
  end

  context '#create' do
    let(:params) { {} }
    let(:user) { create(:user) }

    subject do
      post "/products/#{product.id}/scores", params: params, as: :json
    end

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context "when the user's account has been cancelled" do
          before(:each) do
            product.account.subscription.update(status: 'canceled')
          end

          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context "when the user's trial has expired" do
          before(:each) do
            product.account.subscription.update(
              status: 'trialing',
              trial_end: 1.day.ago
            )
          end

          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context 'when score is valid' do
          let(:product) { user.products.first }
          let(:params) do
            {
              product_id: product.id,
              config: {
                lookback: 604_800_000,
                event_weights: [
                  {
                    weight: 9,
                    filter: {
                      type: 'event',
                      event: 'visited site'
                    }
                  }
                ]
              }
            }
          end

          it 'returns a 204' do
            subject
            expect(json[:id]).to be_a(Integer)
            expect(json[:config]).to eq(params[:config])
          end
        end
      end
    end
  end

  context '#update' do
    let(:params) { {} }
    let(:user) { create(:user) }

    subject do
      put "/products/#{product.id}/scores/1000000", params: params, as: :json
    end

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context "when the user's account has been cancelled" do
          before(:each) do
            product.account.subscription.update(status: 'canceled')
          end

          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context "when the user's trial has expired" do
          before(:each) do
            product.account.subscription.update(
              status: 'trialing',
              trial_end: 1.day.ago
            )
          end

          it 'returns a 403 Forbidden' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end

        context 'when score does not exist' do
          let(:product) { user.products.first }

          it 'returns a 404' do
            subject

            expect(json).to eq(
              status: 404,
              messages: ["Couldn't find Score"]
            )
          end
        end

        context 'when score exists' do
          let(:score) { create(:score, product: product) }

          subject do
            put "/products/#{product.id}/scores/#{score.id}", params: params, as: :json
          end

          context 'when score does not belong to the user' do
            let(:score) { create(:score) }

            it 'returns a 403' do
              subject

              expect(json).to eq(
                status: 403,
                messages: ['You are not authorized to access this page.']
              )
            end
          end

          context 'when score belongs to the user' do
            let(:product) { user.products.first }
            let(:score) { create(:score, product: product) }

            context 'when score is valid' do
              let(:params) do
                {
                  config: {
                    event_weights: [
                      {
                        filter: {
                          type: 'event',
                          event: 'visited site'
                        },
                        weight: 9
                      }
                    ],
                    lookback: 604_800_000
                  }
                }
              end

              it 'returns a 204' do
                subject

                expect(json[:id]).to be_a(Integer)
                expect(json[:config]).to eq(params[:config])
              end
            end
          end
        end
      end
    end
  end
end
