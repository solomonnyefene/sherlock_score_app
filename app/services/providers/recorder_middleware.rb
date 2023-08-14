module Providers
  class RecorderMiddleware < Faraday::Response::Middleware
    # Public: Initialize a new Logger middleware.
    #
    # app - A Faraday-compatible middleware stack or application.
    # logger - A Logger-compatible object to which the log information will
    #          be recorded.
    # tags - An optional array of tags to apply to the log output.
    #
    # Returns a Logger instance.
    #
    def initialize(app, transactions = [])
      super(app)
      @transactions = transactions
    end

    def on_complete(env)
      @transactions.push({
        request: format_request(env),
        response: format_response(env)
      })
    end

    private

      def format_request(env)
        {
          method: env.method,
          url: env.url,
          headers: env.request_headers,
          body: env.request_body
        }
      end

      def format_response(env)
        {
          headers: env.response_headers,
          body: env.response_body
        }
      end
  end
end
