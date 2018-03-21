module Kissmetrics
  module CAR
    class Response
      TOKEN_AUTH_ERROR_RESPONSE = 'HTTP Token: Access denied.'.freeze
      PARSE_ERROR = 'Could not parse response from server'.freeze

      attr_reader :status, :body

      include Tokenable

      def initialize(response)
        @status = response.status
        @body = response.body

        log
      end

      def successful?
        status == 200 || status === 204
      end

      def payload
        return unless successful?

        from_jwt(json[:payload])
      end

      def json
        Oj.load(body, symbol_keys: true)
      rescue Oj::ParseError
        json_parse_error
      end

      def error_json
        {
          status: json[:status],
          messages: json[:messages].map { |msg| "CAR: #{msg}" }
        }
      end

      private

      def log
        if successful?
          Rails.logger.info("Communication with core-app-rails was successful: response_status=#{status}")
        else
          Rails.logger.error <<-ERROR.squish
            There was an error communicating with core-app-rails:
            response_status=#{status}
            response_body=#{body}
          ERROR
        end
      end

      def json_parse_error
        if body.include?(TOKEN_AUTH_ERROR_RESPONSE)
          { status: 401, messages: [TOKEN_AUTH_ERROR_RESPONSE] }
        else
          { status: 500, messages: [PARSE_ERROR] }
        end
      end
    end
  end
end
