class SalesforceWorker

  include Sidekiq::Worker

  attr_reader :result

  def perform(result)
    @result = result
    push_contacts
  end

  private

  def push_contacts
    segments.each do |segment|
      puts "Pushing #{segment['users'].length} contacts."
      segment['users'].reject { |u| u['email'].nil? }.each do |user|
        api.create_contact(
          email: user['email'],
          last_name: user['email'],
          segments: [segment['name']],
          score: (user['new_score'] * 100).round(1)
        )
        puts "Pushed #{user['email']}"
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

  def segments
    result['segments']
  end

  def score_name
    result['score_name']
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end
end
