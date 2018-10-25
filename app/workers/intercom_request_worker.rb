class IntercomRequestWorker

  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_throttle({
    # Per https://developers.intercom.com/reference#rate-limiting
    threshold: { limit: 80, period: 10.seconds }
  })

  attr_reader :connection_authorization_id

  def perform(connection_authorization_id, user)
    @connection_authorization_id = connection_authorization_id
    api = Providers::Intercom.new(connection_authorization.credentials['access_token'])

    response = api.update_user(user)

    unless response.success?
      log("Intercom update failed #{response.body.to_json}", :error)
    end
  end

  private

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(connection_authorization_id)
  end

  def log(message, level = :info)
    Rails.logger.send(level, "#{self.class}: #{message}")
  end
end
