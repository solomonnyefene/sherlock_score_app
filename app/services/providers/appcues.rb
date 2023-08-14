module Providers
  class Appcues
    API_URL = "https://api.appcues.net".freeze

    attr_reader :account_id

    def initialize(account_id)
      @account_id = account_id
    end

    def update_profile(user_id, traits)
      log "Sending profile update to Appcues."
      post("/v1/accounts/#{ account_id }/users/#{ user_id }/activity", {
        profile_update: traits
      })
    end

    private

      def log(message, level = :info)
        Rails.logger.send(level, "Appcues: #{message}")
      end

      def post(path, params = {}, headers = {})
        request(:post, path, params, headers)
      end

      def request(method, path, params = {}, headers = {})
        response = connection.send(method) do |request|
          request.path = path
          request.headers.merge(headers)
          request.body = params
        end

        response.body
      rescue Faraday::ParsingError => e
        log("#{method.to_s.upcase} #{path}: #{e}", :error)

        raise
      end

      def connection
        @connection ||= Faraday.new(url: API_URL) do |conn|
          conn.request :json
          conn.use FaradayMiddleware::Mashify
          conn.use Faraday::Response::ParseJson
          conn.adapter Faraday.default_adapter
        end
      end
  end
end
