class SlackWorker
  SLACK_ATTACHMENT_SIZE_LIMIT = 7000
  QUANTILE_NAMES = [
    'Least Engaged', # 0 - 24
    'Passive', # 25 - 49
    'Engaged', # 50 - 74
    'Most Engaged' # 75 -100
  ]

  SCORE_RANGES = [
    '0 - 24',
    '25 - 49',
    '50 - 74',
    '75 - 100'
  ]
  include Sidekiq::Worker

  def perform(connection_id, config, payload)
    @payload = payload
    @config = config
    @connection_id = connection_id

    @slack = Providers::Slack.new(connection.config, connection.credentials)
    return
    @config['channels'].each do | channel |
      channel_id = channel['id']
      # response = @slack.send_message realtime_message channel_id
      # @TODO Error handling, boi.
    end
  end

  private

  def realtime_message(channel_id)
    count = people.length
    noun = count === 1 ? 'person' : 'people'
    verb = count === 1 ? 'is' : 'are'
    {
      icon_url: 'https://cdn.dribbble.com/users/1110694/screenshots/3201285/sherlock_dribbble.png',
      username: "sherlockbot",
      channel: channel_id,
      text: "What's up, Holmes! #{ count } new #{ noun } #{ verb } *#{ segment_name }*.",
      attachments: Oj.generate([
          {
            color: "#46CBA4",
            fields: [
                  {
                    title: "Segment Name",
                    value: segment_name,
                    short: true
                  },
                  {
                    title: "Score Range",
                    value: score_range,
                    short: true
                  },
                  {
                    title: noun.capitalize,
                    value: truncated_people,
                    short: false
                  }

              ]
          }
      ])
    }
  end

  def connection
    @connection ||= Connection.find(@connection_id)
  end

  def people
    @payload['people']
  end

  def parameters
    @payload['parameters']
  end

  def segment_name
    # TODO Custom segments!
    if parameters['bucket']
      bucket_name = QUANTILE_NAMES[parameters['bucket'] - 1]
      return "<https://sherlock-preview-server.herokuapp.com|#{ bucket_name }>"
    end
  end

  def score_range
    # TODO Custom segments!
    if parameters['bucket']
      SCORE_RANGES[parameters['bucket'] - 1]
    end
  end

  def truncated_people
    first_ten = people.slice(0, 10).map{ |p| p['identity'] }.join(', ')

    return first_ten if people.length <= 10

    remaining = people.length - 10
    "#{ first_ten }, +#{ remaining } more"
  end
end
