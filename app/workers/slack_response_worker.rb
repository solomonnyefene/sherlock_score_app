# Takes an interactive response message from Slack and
# triggers the specific response in the flow.

class SlackResponseWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'sherlock'

  attr_reader :slack
  attr_reader :response

  def perform(response)
    # Get the message type.
    type = Providers::Slack::Flows::Base.parse_message_type(response)
    return unless type

    # Init the class for that flow type.
    klass = "Providers::Slack::Flows::#{type.camelize}".safe_constantize
    return unless klass

    flow = klass.new(payload: response)
    flow.handle_response
  end
end
