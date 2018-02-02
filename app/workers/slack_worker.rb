class SlackWorker

  include Sidekiq::Worker

  attr_reader :result

  def perform(result)
    @result = OpenStruct.new result

    daily_messenger = Providers::Slack::Messages::Daily.new(credentials: connection.credentials)

    @result.config['channels'].map do |channel|
      daily_messenger.start_flow(channel['id'], @result)
    end
  end

  private

  def connection
    @connection ||= Connection.find(result.connection_id)
  end
end
