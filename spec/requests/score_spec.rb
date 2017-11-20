require 'rails_helper'

RSpec.describe ScoresController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }
  let(:qapi_endpoint) { "#{ENV['KM_QUERY_API_URI']}/v3/queries/validate" }

  context '#index' do
    subject { get '/scores', as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context 'when scores exist' do
          let(:status) { 200 }
          let(:qapi_response) { { status: status } }
          let(:product) { user.products.first }

          before :each do
            stub_request(:post, qapi_endpoint).to_return(
              status: status,
              body: qapi_response.to_json
            )
            create(:score) # create another user's score to ensure scope

            stub_request(:post, qapi_endpoint).to_return(
              status: status,
              body: qapi_response.to_json
            )
            @users_score = create(:score, product: product)
          end

          it "renders the user's scores only" do
            subject

            expect(json)
              .to eq([
                       {
                         id: @users_score.id,
                         config: @users_score.config.deep_symbolize_keys
                       }
                     ])
          end
        end
      end
    end
  end

  context '#show' do
    subject { get '/scores/1', as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context 'when the score does not exist' do
          it 'renders an error' do
            subject

            expect(json)
              .to eq(status: 404, messages: ["Couldn't find Score with 'id'=1"])
          end
        end

        context 'when the score exists' do
          let(:status) { 200 }
          let(:qapi_response) { { status: status } }

          before :each do
            stub_request(:post, qapi_endpoint).to_return(
              status: status,
              body: qapi_response.to_json
            )
          end

          subject { get "/scores/#{score.id}" }

          context 'but does not belong to the user' do
            let(:score) { create(:score) }

            it 'renders an error' do
              subject

              expect(json).to eq(
                status: 403,
                messages: ['You are not authorized to access this page.']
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
                config: score.config.deep_symbolize_keys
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
    subject { post '/scores', params: params, as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        before :each do
          stub_request(:post, qapi_endpoint).to_return(
            status: status,
            body: qapi_response.to_json
          )
        end

        context 'when score is invalid' do
          let(:status) { 404 }
          let(:qapi_response) { { status: status, messages: ['Reasons'] } }
          let(:product) { user.products.first }
          let(:params) do
            { product_id: product.id, config: { wu: 'tang' } }
          end

          it 'returns a 404' do
            subject

            expect(json).to eq(
              status: 404,
              messages: ['Reasons']
            )
          end
        end

        context 'when score is valid' do
          let(:status) { 200 }
          let(:qapi_response) { { status: status } }
          let(:product) { user.products.first }
          let(:params) do
            {
              product_id: product.id,
              config: {
                lookback: 1_234_567,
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

        context 'when score is valid but for another product' do
          let(:status) { 200 }
          let(:qapi_response) { { status: status } }
          let(:product) { user.products.first }
          let(:params) do
            {
              product_id: 999_999,
              config: {
                lookback: 1_234_567,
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

          it 'returns a 403' do
            subject

            expect(json).to eq(
              status: 403,
              messages: ['You are not authorized to access this page.']
            )
          end
        end
      end
    end
  end

  context '#update' do
    let(:params) { {} }
    let(:user) { create(:user) }
    subject { put '/scores/1', params: params, as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context 'when score does not exist' do
          it 'returns a 404' do
            subject

            expect(json).to eq(
              status: 404,
              messages: ["Couldn't find Score with 'id'=1"]
            )
          end
        end

        context 'when score exists' do
          subject { put "/scores/#{@score.id}", params: params, as: :json }

          before :each do
            stub_request(:post, qapi_endpoint).to_return(
              status: 200,
              body: { status: 200 }.to_json
            )

            @score = score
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

            before :each do
              stub_request(:post, qapi_endpoint).to_return(
                status: status,
                body: qapi_response.to_json
              )
            end

            context 'when score is invalid' do
              let(:status) { 404 }
              let(:qapi_response) { { status: status, messages: ['Reasons'] } }
              let(:params) do
                { product_id: product.id, config: { wu: 'tang' } }
              end

              it 'returns a 404' do
                subject

                expect(json).to eq(
                  status: 404,
                  messages: ['Reasons']
                )
              end
            end

            context 'when score is valid' do
              let(:status) { 200 }
              let(:qapi_response) { { status: status } }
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
                    lookback: 1_234_567
                  }
                }
              end

              it 'returns a 204' do
                subject

                expect(json[:id]).to be_a(Integer)
                expect(json[:config]).to eq(params[:config])
              end
            end

            context 'cannot update product id' do
              let(:status) { 200 }
              let(:qapi_response) { { status: status } }
              let(:params) do
                {
                  product_id: 31_415,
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
                    lookback: 1_234_567
                  }
                }
              end

              it 'returns a 204' do
                subject

                expect(@score.reload.product_id).to_not eq 31_415
                expect(@score.reload.product_id).to eq product.id
              end
            end
          end
        end
      end
    end
  end
end
