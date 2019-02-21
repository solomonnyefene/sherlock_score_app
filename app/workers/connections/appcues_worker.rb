module Connections
  class AppcuesWorker
    include Sidekiq::Worker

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
      requests = users.slice(0, 1).map do |user|
        traits = Hash[
          "SherlockSegments_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => user['segments'].join(', '),
          "SherlockScore_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => (user['score'].to_f * 100).round(1)
        ]

        api.update_profile(user['tracking_id'], traits)
      end
    end

    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
    end
  end
end
