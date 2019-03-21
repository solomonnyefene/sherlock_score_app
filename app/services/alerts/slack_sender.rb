module Alerts
  class SlackSender
    def initialize(api, channel)
      @api = api
      @channel = channel
    end

    def send_messages(messages)
      messages.each do |message|
        response = @api.send_message({
          channel: @channel,
          text: message[:text],
          attachments: message[:attachments]&.to_json
        }.compact)

        unless response.success? && response.body[:ok]
          raise "failed to send message to Slack: #{response.body.to_json}"
        end

        # TODO: avoid sending more than N messages at a time.. send a sentinel message on the Nth and break?
      end
    end
  end
end
