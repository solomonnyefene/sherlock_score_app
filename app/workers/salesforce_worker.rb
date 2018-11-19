class SalesforceWorker

  include Sidekiq::Worker

  attr_reader :logger, :result

  def perform(result)
    @logger = ActiveSupport::TaggedLogging.new(Logger.new(STDOUT))
    @result = result

    log "Starting push for #{ users.length } contacts and #{ groups.length } accounts."

    push_contacts
    push_accounts
  end

  private

  def push_contacts
    users.each do |user|
      # skip users without an email address
      next if user['email'].nil?

      log "Updating contact, user_id: #{ user['id'] }"

      response = api.update_contact(
        email: user['email'],
        segments: user['segments'],
        score: (user['score'].to_f * 100).round(1)
      )
    end
  end

  def push_accounts
    responses = groups.map do |group|
      # Use the trait setting if one is set. Default to group id.
      id = trait_name_mapping ? trait_value(group['id']) : group['tracking_id']
      next if id.nil?

      log "Updating account, group_id: #{ group['id'] }, trait_name_mapping: #{ trait_name_mapping }"

      response = api.update_account(
        id: id,
        score: (group['score'] * 100).round(1)
      )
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

  def users
    result['users']
  end

  def groups
    result['groups']
  end

  def score_name
    result['score_name']
  end

  def trait_values
    result['sf_trait_values']
  end

  def trait_value(group_id)
    trait = trait_values.find { |t| t['group_id'] === group_id}
    if trait.nil? then trait else trait['value'] end
  end

  def trait_name_mapping
    trait_name_mapping ||= connection_authorization.metadata.dig('mapping', 'traitName')
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end

  def log(message)
    logger.tagged('SalesforceWorker', "Connection Authorization ID: #{ connection_authorization.id }") { logger.info message }
  end
end
