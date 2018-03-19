class SalesforceWorker

  include Sidekiq::Worker

  attr_reader :result

  def perform(result)
    @result = result
    push_contacts
  end

  private

  def push_contacts
    puts "Pushing #{users.length} contacts."
    users.each do |user|
      api.update_contact(
        email: user['email'],
        segments: user['segments'],
        score: user['score']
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

  def score_name
    result['score_name']
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end
end
