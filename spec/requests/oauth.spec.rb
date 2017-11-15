require 'rails_helper'

RSpec.describe OauthController do
  let(:user) { create(:user) }

  context 'when authorized' do
    before(:each) { sign_in(user) }

    it 'redirects to the destinations screen with an error set' do
      provider = 'segment'

      get "/destinations/auth/#{provider}/callback?write_key"

      expect(response).to redirect_to("/destinations?error=invalid_credentials&provider=#{provider}")
    end
  end
end
