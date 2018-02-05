# Sends out a daily segment breakdown to Slack, given
# a daily segment diff result.
class SlackWorker

  include Sidekiq::Worker

  attr_reader :result

  def perform(result)
    @result = result

    daily_messenger = Providers::Slack::Flows::Daily.new(credentials: connection.credentials)

    result['config']['channels'].map do |channel|
      daily_messenger.start_flow(channel['id'], @result)
    end

    daily_messenger.db.close
  end

  private

  def connection
    @connection ||= Connection.find(result['connection_id'])
  end
end
