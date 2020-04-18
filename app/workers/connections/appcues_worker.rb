module Connections
  class AppcuesWorker
    include Sidekiq::Worker
    include Enrichment

    def perform(result)
      connection_authorization =
        ConnectionAuthorization.find(result['connection_authorization_id'])
      return unless connection_authorization

      api =
        Providers::Appcues.new(
          connection_authorization.credentials['access_token']
        )

      score_name = result['score_name']

      result['users'].each do |user|
        response =
          api.update_profile(
            user['tracking_id'],
            custom_attributes_for(score_name, user)
          )

        next unless response.status != 200
        log(
          [
            'msg="Appcues request failed"',
            "status=#{response.status}",
            "headers=#{response.headers.to_json}",
            "body=#{response.body.to_json}"
          ].join(' ')
        )
      end
    end

    private

    def log(message, level = :error)
      logger.send(level, "#{self.class}: #{message}")
    end
  end
end
