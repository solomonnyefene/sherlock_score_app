module Slackbot
  module IncomingMessage
    class Webhook < Slackbot::IncomingMessage::Base
      attr_reader :payload, :event

      validates :payload, presence: true
      validates :event, presence: true

      def initialize(raw_message)
        super(raw_message)

        @payload = raw_message[:payload]
        @event = raw_message[:event]
      end
    end
  end
end
