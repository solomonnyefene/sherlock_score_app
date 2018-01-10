module Kissmetrics
  module CAR
    class Response
      attr_reader :status, :body

      include Tokenable

      def initialize(response)
        @status = response.status
        @body = response.body

        log
      end

      def successful?
        status == 200
      end

      def payload
        return unless successful?

        from_jwt(json[:payload])
      end

      def json
        Oj.load(body, symbol_keys: true)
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
    end
  end
end
