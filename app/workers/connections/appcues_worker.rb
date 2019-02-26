module Connections
  class AppcuesWorker
    include Sidekiq::Worker
    include Enrichment

    def perform(result)
      connection_authorization = ConnectionAuthorization.find(result['connection_authorization_id'])

      api = Providers::Appcues.new(connection_authorization.credentials['access_token'])

      score_name = result['score_name']

      result['users'].each do |user|
        api.update_profile(user['tracking_id'], custom_attributes_for(:user, score_name, user))
      end
    end
  end
end
