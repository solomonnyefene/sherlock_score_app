require 'rails_helper'

RSpec.describe OauthController do
  let(:user) { create(:user) }
  let(:user) { create(:user, :registered) }

  context 'when authorized' do
    before(:each) do
      sign_in(user)
      OmniAuth.config.mock_auth[:segment] = nil
      OmniAuth.config.mock_auth[:slack] = nil
    end

    it 'redirects to the config screen' do
      provider = 'slack'

      # Mock a successful Slack authorization.
      OmniAuth.config.mock_auth[:slack] = OmniAuth::AuthHash.new({
        :provider => 'slack',
        :extra => {
          :bot_info => {
            :bot_access_token => 'xoxb-127131411201-127810174082-127813170226-f205827fb956488602bef2068471d7a5',
            :bot_user_id => 'U3BPA937E'
          },
          :raw_info => {
            :ok => true,
            :team => 'Mattison co.',
            :team_id => 'A3V3VC35Y',
            :url => 'https://mattison.slack.com/',
            :user => 'matty',
            :user_id => 'U3BPA937E'
          }
        }
      })

      get "/destinations/auth/#{provider}/callback"

      expect(response).to redirect_to("/destinations/#{ provider }/config")
    end

    it 'redirects to the destinations screen' do
      provider = 'unsupported-integration'

      get "/destinations/auth/#{provider}/callback?write_key"

      expect(response).to redirect_to("/destinations")
    end

    it 'redirects to the destinations screen with error and provider parameters' do
      provider = 'segment'

      # Mock an invalid credentials failure.
      OmniAuth.config.mock_auth[:segment] = :invalid_credentials

      # Make the callback GET request.
      get "/destinations/auth/#{provider}/callback?write_key"

      # Redirect check, bro.
      expect(response).to redirect_to("/destinations?error=invalid_credentials&provider=#{ provider }")
    end
  end
end
