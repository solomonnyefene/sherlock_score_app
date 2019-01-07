require 'rails_helper'

RSpec.describe ProductsController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }

  context '#index' do
    subject { get '/products', as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered' do
        let(:user) { create(:user, :registered) }

        context 'when products exist' do
          let(:product) { user.products.first }

          before do
            another_user = create(:user)
            another_account = create(:account)
            create(:subscription, account: product.account, status: 'active')
            create(:accounts_user, user: another_user, account: another_account)
            create(:product, account: another_account)
          end

          it "renders the user's products only" do
            subject

            expect(json).to eq(
              [
                {
                  id: product.id,
                  account_id: product.account_id,
                  token: product.km_auth_token,
                  km_key: product.km_key,
                  created_at: product.created_at.iso8601,
                  name: product.name,
                  owners: [user.email],
                  account_id_mapping: product.account_id_mapping,
                  account_display_name_mapping: product.account_display_name_mapping,
                }
              ]
            )
          end
        end
      end
    end
  end
end
