require 'rails_helper'

RSpec.describe AccountsController do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }

  context '#index' do
    subject { get '/accounts', as: :json }

    it_behaves_like :authenticated_endpoints

    context 'when authorized' do
      before(:each) { sign_in(user) }

      it_behaves_like :registered_endpoints

      context 'when registered with Kissmetrics' do
        let(:user) { create(:user, :registered) }

        context 'when accounts exist' do
          let(:account) { user.accounts.first }

          before do
            create(:subscription, account: account, status: 'active')
            another_user = create(:user)
            another_account = create(:account)
            create(:accounts_user, user: another_user, account: another_account)
          end

          it "renders the user's accounts only" do
            subject

            expect(json)
              .to eq([{ id: account.id }])
          end
        end
      end
    end
  end
end
