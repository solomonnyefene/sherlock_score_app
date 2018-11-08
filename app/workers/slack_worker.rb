class SlackWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result
    log_channel_count
    daily_messenger = Providers::Slack::Flows::Daily.new(
      credentials: connection_authorization.credentials
    )

    channels.each do |channel|
      log_channel(channel)
      response = daily_messenger.start_flow(channel['id'], @result)

      if response.success?
        log_success(channel)
      else
        log_failure(channel)
        SlackWorker.perform_at(3.minutes.from_now.to_f, result)
      end
    end
  end

  private

  def log(message, level = :info)
    logger.send(level, "#{self.class}: #{message}")
  end

  def connection_authorization_id
    @connection_authorization_id ||= @result['connection_authorization_id']
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(connection_authorization_id)
  end

  def config
    @config ||= @result['config'].to_h
  end

  def channels
    @channels ||= config['channels'].to_a
  end

  def log_channel_count
    log([
      'msg="Fanning out to channels."',
      "result=#{@result.to_json}",
      "channels=#{channels.length}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_channel(channel)
    log([
      'msg="Fanning out to channel."',
      "channel=#{channel.to_json}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '))
  end

  def log_success(channel)
    log([
      'msg="Slack message sent successfully."',
      "channel=#{channel.to_json}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_failure(channel)
    log([
      'msg="Slack message unsuccessful. Rescheduling."',
      "channel=#{channel.to_json}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :error)
  end
end
