module Connections
  class AppcuesWorker
    include Sidekiq::Worker
    include Enrichment

    attr_reader :result, :api

    def perform(result)
      @result = result
      @api = Providers::Appcues.new(connection_authorization.credentials['access_token'])

      update_profiles
    end

    private

    def users
      result['users']
    end

    def update_profiles
      score_name = result['score_name']

      requests = users.slice(0, 1).map do |user|
        api.update_profile(user['tracking_id'], custom_attributes_for(:user, score_name, user))
      end
    end

    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
    end
  end
end
