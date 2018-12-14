module Slackbot
  module IncomingMessage
    class Webhook < Slackbot::IncomingMessage::Base
      attr_reader :event

      validates :payload, presence: true
      validates :callback_id, presence: true
      # validates :event, presence: true

      def initialize(raw_message)
        super(raw_message)

        @payload_json = raw_message[:payload] || {}.to_json
        @event = raw_message[:event]
      end

      def payload
        @payload ||= Oj.load(@payload_json, symbol_keys: true)
      end

      def team_id
        payload[:team].to_h[:id]
      end

      def url
        payload[:response_url]
      end

      def callback_id
        payload[:callback_id]
      end

      def actions
        payload[:actions].to_a
      end

      def action
        actions.first.try(:[], :value)
      end

      def selected_options
        actions.first.try(:[], :selected_options).to_a
      end

      def selected_option
        selected_options.first.try(:[], :value)
      end

      def webhook?
        true
      end
    end
  end
end
