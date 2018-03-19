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
      traits = {
        'Sherlock Segments': user['segments'].join(', '),
        'Sherlock Score': user['score']
      }

      puts user['id']
      puts traits
      api.update_profile(user['id'], traits)
    end
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end
end
