module Slackbot
  module IncomingMessage
    class Webhook < Slackbot::IncomingMessage::Base
      attr_reader :payload, :callback_id, :event

      validates :payload, presence: true
      validates :callback_id, presence: true
      # validates :event, presence: true

      def initialize(raw_message)
        super(raw_message)

        @payload = raw_message[:payload]
        @callback_id = raw_message[:callback_id]
        @event = raw_message[:event]
      end

      def webhook?
        true
      end
    end
  end
end
