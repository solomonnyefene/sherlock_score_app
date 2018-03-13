require 'rails_helper'

RSpec.describe SegmentsController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }
  let(:product) { create(:product) }

  before(:each) do
    create(:subscription, status: 'active', account: product.account)
    seed_event(id: 1, name: 'visited site')
  end

  context '#index' do
    subject { get "/products/#{product.id}/segments", as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authenticated' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }
        let(:product) { user.products.first }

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
          before do
            product.account.subscription.update(
              status: 'trialing',
              trial_end: 3.days.ago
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

        context 'when authorized' do
          let(:user) { create(:user, :registered) }
          let(:product) { user.products.first }

          context 'when there are no segments' do
            it 'returns and empty array' do
              subject

              expect(json).to eq([])
            end
          end

          context 'when segments exist' do
            let!(:unauthorized_segment) { create(:segment) }
            let!(:segment) do
              create(:segment, created_by_user: user, product: product)
            end

            it 'returns the segments for that product' do
              subject

              expect(json).to eq(
                [
                  {
                    id: segment.id,
                    product_id: product.id,
                    created_by_user_id: user.id,
                    name: 'My Custom Segment',
                    filter_definition: {
                      type: 'and',
                      operands: [
                        {
                          type: 'event',
                          event: 1
                        }
                      ]
                    }
                  }
                ]
              )
            end
          end
        end
      end
    end
  end

  context '#create' do
    let(:params) { {} }

    subject { post "/products/#{product.id}/segments", params: params, as: :json }

    it_behaves_like :authenticated_endpoints

    before(:each) do
      product.account.subscription.update(status: 'active')
    end

    context 'when authenticated' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }
        let(:product) { user.products.first }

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

        context 'when authorized' do
          let(:user) { create(:user, :registered) }
          let(:product) { user.products.first }

          context 'when invalid' do
            let(:params) { { name: 'My Custom Segment' } }

            it 'returns a 400 Bad Request' do
              subject

              expect(json).to eq(
                status: 400,
                messages: ["Filter definition can't be blank"]
              )
            end
          end

          context 'when config is invalid' do
            let(:params) do
              {
                name: 'My Custom Segment',
                filter_definition: { wu: 'tang' }
              }
            end

            it 'returns a 400 Bad Request' do
              subject

              expect(json).to eq(
                status: 400,
                messages: ["Type can't be blank"]
              )
            end
          end

          context 'when valid' do
            let(:params) do
              {
                name: 'My Custom Segment',
                filter_definition: {
                  type: 'and',
                  operands: [
                    {
                      type: 'event',
                      event: 1
                    }
                  ]
                }
              }
            end

            it 'returns a 200' do
              subject

              expect(json[:id]).to be_an Integer
              expect(json.except(:id)).to eq(
                product_id: product.id,
                created_by_user_id: user.id,
                name: 'My Custom Segment',
                filter_definition: {
                  type: 'and',
                  operands: [
                    {
                      type: 'event',
                      event: 1
                    }
                  ]
                }
              )
            end
          end
        end
      end
    end
  end

  context '#update' do
    let(:params) { {} }
    let(:segment) { create(:segment) }

    subject do
      put "/products/#{product.id}/segments/#{segment.id}", params: params, as: :json
    end

    it_behaves_like :authenticated_endpoints

    context 'when authenticated' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }
        let(:product) { user.products.first }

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

        context 'when authorized' do
          let(:user) { create(:user, :registered) }
          let(:product) { user.products.first }
          let(:segment) { create(:segment, created_by_user: user, product: product) }

          context 'when the request to QAPI is successful' do
            it 'returns the segment' do
              subject

              expect(json).to eq({
                id: segment.id,
                product_id: product.id,
                created_by_user_id: user.id,
                name: 'My Custom Segment',
                filter_definition: {
                  type: 'and',
                  operands: [
                    {
                      type: 'event',
                      event: 1
                    }
                  ]
                }
              })
            end
          end

          context 'when invalid' do
            let(:params) { { name: nil } }

            it 'returns a 400 Bad Request' do
              subject

              expect(json).to eq(
                status: 400,
                messages: ["Name can't be blank"]
              )
            end
          end
        end
      end
    end
  end

  context '#destroy' do
    let(:params) { {} }
    let(:segment) { create(:segment) }

    subject do
      delete "/products/#{product.id}/segments/#{segment.id}", params: params, as: :json
    end

    it_behaves_like :authenticated_endpoints

    context 'when authenticated' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }
        let(:product) { user.products.first }

        context "when the user's account has been cancelled" do
          let(:segment) { create(:segment, product: product) }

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
          let(:segment) { create(:segment, product: product) }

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

        context 'when authorized' do
          let(:user) { create(:user, :registered) }
          let(:product) { user.products.first }
          let(:segment) do
            create(:segment, created_by_user: user, product: product)
          end

          context 'when the delete fails' do
            before :each do
              allow_any_instance_of(Segment).to receive(:destroy).and_return false
            end

            it 'returns a 400 Bad Request' do
              subject

              expect(json[:status]).to eq 400
            end
          end

          context 'when the delete succeeds' do
            let(:segment) do
              create(:segment, created_by_user: user, product: product)
            end

            it 'returns the segment as json' do
              subject

              expect(json).to eq(
                id: segment.id,
                product_id: product.id,
                created_by_user_id: user.id,
                name: 'My Custom Segment',
                filter_definition: {
                  type: 'and',
                  operands: [
                    {
                      type: 'event',
                      event: 1
                    }
                  ]
                }
              )
            end
          end
        end
      end
    end
  end
end
