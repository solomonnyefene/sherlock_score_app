class SlackWorker
  QUANTILE_NAMES = [
    'Unengaged',
    'In Danger',
    'Passive',
    'Engaged',
    'Highly Engaged'
  ]
  include Sidekiq::Worker

  sidekiq_options queue: 'sherlock_slack'

  def perform(message)
    @message = message

    @slack = Providers::Slack.new(connection.config, connection.credentials)

    channels.each do |channel|
      people.each do | person |
        slack_message = {
          icon_url: 'https://cdn.dribbble.com/users/1110694/screenshots/3201285/sherlock_dribbble.png',
          username: "sherlockbot",
          channel: channel['id'],
          text: "`#{ person }` is *#{ QUANTILE_NAMES[quantile] }*"
        }

        @slack.send_message slack_message
      end
    end

  end

  private

  def message
    @message
  end

  def connection
    @connection ||= Connection.find(message['connection_id'])
  end

  def channels
    message['segment_config']
  end

  def people
    message['people']
  end

  def quantile
    message['segment']  - 1
  end
end
