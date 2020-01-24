module Alerts
  # Public: Convert objects into a format for webhooks.
  class WebhookFormatter
    def initialize(_alert); end

    # Public: Accepts a list of subjects and formats them for passing
    #         to a webhook.
    #
    #         A webhook doesn't require any special formatting right now
    #         so we just pass on the input.
    #
    # subjects - An Array of Hashes containing data on either users or
    #            accounts.
    #
    # Returns Array of Hashes
    def format_messages(subjects)
      subjects
    end
  end
end
