module Slackbot
  module IncomingMessage
    class Webhook < Slackbot::IncomingMessage::Base
      attr_reader :event

      validates :payload, presence: true
      validates :callback_id, presence: true
      # validates :event, presence: true

      def initialize(raw_message)
        super(raw_message)

        @payload_json = raw_message[:payload]
        @event = raw_message[:event]
      end

      def payload
        @payload ||= Oj.load(@payload_json, symbol_keys: true)
      end

      def team_id
        super || payload[:team][:id]
      end

      def callback_id
        payload[:callback_id]
      end

      def webhook?
        true
      end
    end
  end
end
