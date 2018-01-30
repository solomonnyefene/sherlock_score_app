class SlackWorker
  SLACK_ATTACHMENT_SIZE_LIMIT = 7000
  QUANTILE_NAMES = [
    'Least Engaged', # 0 - 24
    'Passive', # 25 - 49
    'Engaged', # 50 - 74
    'Most Engaged' # 75 -100
  ].freeze

  SCORE_RANGES = [
    '0 - 24',
    '25 - 49',
    '50 - 74',
    '75 - 100'
  ].freeze

  include Sidekiq::Worker

  def perform(result)
    @result = result

    slack = Providers::Slack.new(result['config'], connection.credentials)

    result['config']['channels'].map do |channel|
      slack.send_message realtime_message(channel['id'])
    end
  end

  private

  def realtime_message(channel_id)
    count = result['total_users']
    noun = count == 1 ? 'person' : 'people'
    verb = count == 1 ? 'is' : 'are'
    {
      icon_url: 'https://cdn.dribbble.com/users/1110694/screenshots/3201285/sherlock_dribbble.png',
      username: 'sherlockbot',
      channel: channel_id,
      text: "What's up, Holmes! #{count} users have new scores today.",
      attachments: attachments(noun)
    }
  end

  def attachments(noun)
    Oj.generate([{
      color: '#46CBA4',
      fields: segment_fields
    }])
  end

  def segment_fields
    result['segments'].map do |segment|
      {
        title: segment['name'],
        value: segment['users'].length,
        short: true
      }
    end
  end

  def result
    @result
  end

  def connection
    @connection ||= Connection.find(result['connection_id'])
  end
end
