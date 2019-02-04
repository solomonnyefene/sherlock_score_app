class SalesforceProfilesWorker

  include Sidekiq::Worker

  sidekiq_options queue: 'background'

  attr_reader :logger, :connection_authorization_id

  def perform(connection_authorization_id)
    @logger = ActiveSupport::TaggedLogging.new(Logger.new(STDOUT))
    @connection_authorization_id = connection_authorization_id

    return if connection_authorization.integration != 'salesforce'

    update_profiles
  end

  private

  def update_profiles
    log "Updating Salesforce profile permissions."
    responses = api.update_profiles

    results = responses.flat_map do |response|
      response['Envelope']['Body']['updateMetadataResponse']['result']
    end

    results.each do |result|
      if result['success'] == 'true'
        log "Successfully update #{ result['fullName'] } profile."
      else
        log "Failed to updated #{ result['fullName'] } profile."
      end
    end
  end

  def api
    @api ||= Providers::Salesforce::Api.new(
      connection_authorization_id: connection_authorization.id,
      access_token: connection_authorization.credentials['access_token'],
      refresh_token: connection_authorization.credentials['refresh_token'],
      urls: connection_authorization.metadata['urls']
    )
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(connection_authorization_id)
  end

  def log(message)
    logger.tagged('SalesforceProfilesWorker', "Connection Authorization ID: #{ connection_authorization_id }") { logger.info message }
  end
end
