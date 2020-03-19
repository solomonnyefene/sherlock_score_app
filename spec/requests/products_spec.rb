require 'rails_helper'

RSpec.describe ProductsController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }

  context '#index' do
    subject { get '/products', as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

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
                account_display_name_mapping: product.account_display_name_mapping,
                account_id: product.account_id,
                account_id_mapping: product.account_id_mapping,
                created_at: product.created_at.iso8601,
                id: product.id,
                km_key: product.km_key,
                name: product.name,
                owner_email_trait: product.owner_email_trait,
                owner_name_trait: product.owner_name_trait,
                owners: [user.email],
                token: product.km_auth_token,
              }
            ]
          )
        end
      end
    end
  end
end
