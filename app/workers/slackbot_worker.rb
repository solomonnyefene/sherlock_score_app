# Recieves an message from Slack, and responds appropriately.  Uses
# Slackbot::Router to find which Slackbot::Controller should respond to the
# request.  Instantiates the controller with the request as context and invokes
# the appropriate action similar to Rails.  This is primarily a means of
# organizing the various conversations which can have many request-response
# paths.
class SlackbotWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'slackbot'

  attr_reader :request_params

  def perform(request)
    @request_params = request.deep_symbolize_keys

    route = Slackbot::Router.match(request_params)
    controller_class = route[:controller].safe_constantize
    controller = controller_class.new(request_params, logger)

    controller.send(route[:action])
    track if message.command?
  end

  private

  def message
    @message ||= Slackbot::IncomingMessage::Base.from_message(request_params)
  end

  def segmentio
    @segmentio ||= Providers::Segment.new(ENV['SEGMENT_WRITE_KEY'])
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.where(
      "metadata ->> 'team_id' = '#{request_params[:team_id]}'"
    ).first
  end

  def product
    @product ||= connection_authorization&.product
  end

  def track
    batched_events = product&.account&.users.to_a.map do |user|
      {
        type: 'track',
        userId: user.email,
        event: 'Ran Slack Command'
      }
    end

    segmentio.batch(batched_events)
  end
end
