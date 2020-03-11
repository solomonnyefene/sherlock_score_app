require 'rails_helper'

RSpec.describe 'Sherlock Users' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let!(:user) { create(:user, :registered) }

  describe '#index' do
    before do
      sign_in(user)
      get '/app/sherlock_users', as: :json
    end

    describe 'keys' do
      subject { json[:users][0].keys }

      it { should include :id }
      it { should include :display_name }
    end
  end
end
