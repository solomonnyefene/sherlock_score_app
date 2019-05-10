# Send messages to Slack.
#
# Error messages, including rate limit errors, are to be handled elsewhere.
#
module Alerts
  class SlackSender
    def initialize(api, channel)
      @api = api
      @channel = channel
    end

    def send_message(message)
      response = @api.send_message({
        channel: @channel,
        text: message[:text],
        attachments: message[:attachments]&.to_json
      }.compact)

      unless response.success? && response.body[:ok]
        raise RuntimeError, "failed to send message to Slack: #{response.body.to_json}"
      end
    end
  end
end
