module Slackbot
  module IncomingMessage
    class Base
      include ActiveModel::Validations

      attr_reader :team_id, :url

      validates :team_id, presence: true
      validates :url, presence: true

      def initialize(raw_message)
        @team_id = raw_message[:team_id]
        @url = raw_message[:response_url]
      end

      def command?
        false
      end

      def webhook?
        false
      end

      def self.from_message(raw_message)
        params = raw_message.deep_symbolize_keys

        if params[:payload]
          Slackbot::IncomingMessage::Webhook.new(params)
        else
          Slackbot::IncomingMessage::Command.new(params)
        end
      end
    end
  end
end
