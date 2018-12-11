module Slackbot
  module Controllers
    class Base
      include Slackbot::Helpers::TagHelpers
      include Slackbot::Helpers::UserViewHelpers

      DEFAULT_ERROR = 'There was an error processing this request.'.freeze

      attr_reader :request

      def initialize(request)
        @request = request || {}
      end

      def params
        @params ||= Oj.load(request[:payload], symbol_keys: true)
      end

      def render(response)
        slack.respond_with_url(message.url, response)
      end

      def render_error(message = DEFAULT_ERROR)
        render(text: message || DEFAULT_ERROR)
      end

      def connection_authorization
        @connection_authorization ||= ConnectionAuthorization.where(
          "metadata ->> 'team_id' = '#{message.team_id}'"
        ).first
      end

      def score
        @score ||= (
          connection_authorization&.connections&.active&.first&.score || product&.scores&.first
        )
      end

      def message
        @message ||= Slackbot::IncomingMessage::Base.from_message(request)
      end

      def credentials
        @credentials ||= connection_authorization&.credentials
      end

      def product
        @product ||= connection_authorization&.product
      end

      def slack
        @slack ||= ::Providers::Slack::API.new(credentials)
      end

      def segmentio
        @segmentio ||= Providers::Segment.new(ENV['SEGMENT_WRITE_KEY'])
      end
    end
  end
end
