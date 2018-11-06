# Sends out a daily segment breakdown to Slack, given
# a daily segment diff result.
class SlackWorker

  include Sidekiq::Worker

  attr_reader :result

  def perform(result)
    @result = result

    daily_messenger = Providers::Slack::Flows::Daily.new(credentials: connection_authorization.credentials)

    result['config']['channels'].to_a.each do |channel|
      daily_messenger.start_flow(channel['id'], @result)
    end
  end

  private

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end
end
