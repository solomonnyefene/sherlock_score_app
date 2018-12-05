module Slackbot
  module Controllers
    class Base
      include Slackbot::Helpers::TagHelpers

      attr_reader :request

      def initialize(request)
        @request = request || {}
      end

      def params
        @params ||= Oj.load(request[:payload], symbol_keys: true)
      end

      def render(response)
        slack.respond_with_url(request[:response_url], response)
      end

      def credentials
        @credentials ||= ConnectionAuthorization.where(
          "metadata ->> 'team_id' = '#{request[:team_id]}'"
        ).first&.credentials
      end

      def slack
        @slack ||= ::Providers::Slack::API.new(credentials)
      end
    end
  end
end
