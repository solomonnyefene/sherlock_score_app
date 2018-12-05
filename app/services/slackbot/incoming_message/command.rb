module Slackbot
  module IncomingMessage
    class Command < Slackbot::IncomingMessage::Base
      attr_reader :command, :text

      validates :command, presence: true, format: { with: /\A\/sherlock\z/ }
      # validates :text, presence: true

      def initialize(raw_message)
        super(raw_message)

        @command = raw_message[:command]
        @text = raw_message[:text]
      end

      def command?
        true
      end

      def args
        text.to_s.gsub(/[^a-zA-Z]/, '').gsub(/\s+/, ' ').split(' ')
      end
    end
  end
end
