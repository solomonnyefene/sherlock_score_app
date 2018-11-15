# Takes an interactive response message from Slack and
# triggers the specific response in the flow.

class SlackResponseWorker
  SEGMENT_API_URL = 'https://api.segment.io'.freeze

  include Sidekiq::Worker

  sidekiq_options queue: 'sherlock'

  attr_reader :slack, :response, :team_id

  def perform(response, team_id)
    @team_id = team_id
    @response = response

    # Get the message type.
    if response['payload']
      type = Providers::Slack::Flows::Base.parse_message_type(Oj.load(response['payload']))
      # Init the class for that flow type.
      klass = "Providers::Slack::Flows::#{type.camelize}".safe_constantize
      return unless klass

      flow = klass.new(payload: Oj.load(response['payload']))
      flow.handle_response
    elsif response['command'] == "/sherlock"
      email = response['text'][/(?:show)\s(.*)/, 1]
      if email.nil?
        send_help_message and return if email.nil?
      else
        results = db.search_globally_for(
          email,
          score.id,
          lookback: score.lookback,
          limit: 20
        )

        results.empty? ? send_no_result_message(email) : send_result_message(email, results)

        track_command_events
      end
    end
  end

  private

  def send_help_message
    begin
      slack.api.respond_with_url(
        response['response_url'],
        {
          "text": ":wave: What's up Holmes? Need some help with `/sherlock`?",
          "attachments": [
            {
              "text": "Search for a user:\n`/sherlock show {email}`",
              "mrkdwn_in": [
                "text"
              ]
            }
          ]
        }
      )
    rescue Faraday::ParsingError
    end
  end

  def send_no_result_message(email)
    begin
      slack.api.respond_with_url(
        response['response_url'],
        {
          "text": ":thinking_face: I couldn't find anyone with an email like *#{ email }*. Try a different search term.",
        }
      )
    rescue Faraday::ParsingError
    end
  end

  def send_result_message(email, results)
    begin
      slack.api.respond_with_url(
        response['response_url'],
        {
          "text": ":raised_hands: Here's the top #{ results.length } results for *#{ email }*!",
          attachments: [{
            "attachment_type": 'default',
            mrkdwn_in: ['fields'],
            "fields": result_fields(results)
          }]
        }
      )
    rescue Faraday::ParsingError
    end
  end

  def result_fields(results)
    results.map do |user|
      display_name = user['email']
      if !user['score']
        next {
          value: "*<#{ENV['APP_ROOT']}/user/#{user['id']}|#{display_name}>*",
          short: false
        }
      end
      old_score = (user['score_last_period'] * 100.0).round(1)
      new_score = (user['score'] * 100.0).round(1)

      score_diff = new_score - old_score
      abs_change = score_diff.abs.round(1)
      verb = score_diff.negative? ? '-' : '+'

      yugeChange = abs_change > 25
      indicator = yugeChange ? (score_diff.positive? ? ' 🔥' : ' ❄️') : ''

      {
        value: "*<#{ENV['APP_ROOT']}/user/#{user['id']}|#{display_name}>* *#{new_score}* (#{verb}#{abs_change} points)#{ indicator }",
        short: false
      }
    end
  end

  def slack
    slack ||= Providers::Slack::Flows::Base.new(payload: response['event'] || {}, credentials: connection_authorization_by_team_id.credentials)
  end

  def connection_authorization_by_team_id
    ConnectionAuthorization.where("metadata ->> 'team_id' = '#{ team_id }'").first
  end

  def db
    @db ||= ReportingDB::Connection.new(db_name, product.timezone)
  end

  def db_name
    @db_name ||= product.reporting_database
  end

  def product
    @product ||= Product.find_by(id: connection_authorization_by_team_id.product_id)
  end

  def score
    product.scores.first
  end

  def users
    product.account.users
  end

  def track_command_events
    requests = users.map do |user|
      {
        type: 'track',
        userId: user.email,
        event: 'Ran Slack Command'
      }
    end

    post('v1/batch', {
      batch: requests
    })
  end

  def post(path, params = {}, headers = {})
    req(:post, path, params, headers)
  end

  def req(method, path, params = {}, headers = {})
    response = connection.send(method) do |request|
      request.path = path
      request.headers.merge(headers)
      request.body = params
    end

    response.body
  rescue Faraday::ParsingError => e
    log("#{method.to_s.upcase} #{path}: #{e}", :error)

    raise
  end

  def log(message, level = :info)
    logger.send(level, "#{self.class.name}: #{message}")
  end

  def connection
    @connection ||= Faraday.new(url: SEGMENT_API_URL) do |conn|
      conn.request :json
      conn.basic_auth(ENV['SEGMENT_WRITE_KEY'], '')
      conn.use FaradayMiddleware::Mashify
      conn.use Faraday::Response::ParseJson
      conn.adapter Faraday.default_adapter
    end
  end
end
