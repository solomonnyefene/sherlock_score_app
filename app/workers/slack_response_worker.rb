# Takes an interactive response message from Slack and
# triggers the specific response in the flow.

class SlackResponseWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'sherlock'

  attr_reader :slack, :response, :dialog_flow

  def perform(response)
    # Get the message type.
    type = Providers::Slack::Flows::Base.parse_message_type(response)
    if !type
      puts response.class
      klass = Providers::Slack::Flows::Base.new(payload: response)
      df_response = classify response['text']
      klass.api.send_message df_response[:result][:fulfillement][:messages][0][:speech]
    end
    return unless type

    # Init the class for that flow type.
    klass = "Providers::Slack::Flows::#{type.camelize}".safe_constantize
    return unless klass

    flow = klass.new(payload: response)
    flow.handle_response
  end

  private

  def classify(text)
    dialog_flow.text_request text
  end

  def dialog_flow
    @dialog_flow ||= ApiAiRuby::Client.new(
        :client_access_token => ENV['DIALOG_FLOW_CLIENT_TOKEN']
    )
  end
end
