# Similar to Providers::Segment, except these events are to be
# linked to our own internal key
module InternalSegmentTracker
  API_KEY = ENV['SEGMENT_WRITE_KEY']
  API_URL = 'https://api.segment.io'.freeze

  CANCELED_EVENT = 'Canceled'.freeze
  CONNECTED_TO_SEGMENT_EVENT = 'Connected to Segment'.freeze
  RAN_SLACK_COMMAND_EVENT = 'Ran Slack Command'.freeze
  RECEIVED_DATA_EVENT = 'Received Data'.freeze
  TRIAL_EXPIRED_EVENT = 'Trial Expired'.freeze

  def self.alert_triggered(name: 'Slack', user_ids:)
    batch(track_event_requests("Alert Triggered - #{name}", user_ids))
  end

  def self.canceled(user_ids)
    batch(track_event_requests(CANCELED_EVENT, user_ids))
  end

  def self.connected_to_segment(user_ids)
    batch(track_event_requests(CONNECTED_TO_SEGMENT_EVENT, user_ids))
  end

  def self.received_data(user_ids)
    batch(track_event_requests(RECEIVED_DATA_EVENT, user_ids))
  end

  def self.ran_slack_command(user_ids)
    batch(track_event_requests(RAN_SLACK_COMMAND_EVENT, user_ids))
  end

  def self.group_call(user_id, group_id, traits)
    request(:post, 'v1/group', group_requests(group_id, traits, user_id))
  end

  def self.trial_expired(user_ids)
    batch(track_event_requests(TRIAL_EXPIRED_EVENT, user_ids))
  end

  def self.batch(requests)
    return if requests.empty?

    request(:post, 'v1/batch', batch: requests)
  end
  private_class_method :batch

  def self.group_requests(group_id, traits, user_id = nil)
    {
      type: 'group',
      userId: user_id,
      groupId: group_id.to_s,
      traits: traits
    }.compact
  end
  private_class_method :group_requests

  def self.track_event_requests(event, user_ids)
    user_ids.map do |user_id|
      {
        type: 'track',
        userId: user_id,
        event: event
      }
    end
  end
  private_class_method :track_event_requests

  def self.request(method, path, params = {})
    response = connection.send(method) do |request|
      request.path = path
      request.body = params
    end

    response.body
  end
  private_class_method :request

  def self.connection
    @connection ||= Faraday.new(url: API_URL) do |conn|
      conn.request :json
      conn.basic_auth(API_KEY, '')
      conn.use FaradayMiddleware::Mashify
      conn.use Faraday::Response::ParseJson
      if ENV.key?('REQUEST_DEBUG')
        conn.response :logger, ::Logger.new(STDOUT), bodies: true
      end
      conn.adapter Faraday.default_adapter
    end
  end
  private_class_method :connection
end
