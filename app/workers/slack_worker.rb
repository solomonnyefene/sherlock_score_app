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

    config['channels'].each do | channel |
      channel_id = channel['id']
      response = @slack.send_message realtime_message(channel_id)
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
                    title: "Score Profile",
                    value: score_name,
                    short: true
                  },
                   {
                    title: "Segment Name",
                    value: segment_name,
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

  def result
    @result ||= Oj.load(@message)
  end

  def connection
    @connection ||= Connection.find(result['connection_id'])
  end

  def config
    result['config']
  end

  def people
    result['people']
  end

  def segment_name
    result['segment_name']
  end

  def score_name
    result['score_name']
  end

  def truncated_people
    first_four = people.slice(0, 4).join(', ')

    return first_four if people.length <= 4

    remaining = people.length - 4
    "#{ first_four }, +#{ remaining } more"
  end
end
