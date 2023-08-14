module Providers
  class Segment
    API_URL = "https://api.segment.io".freeze
    INTEGRATION_NAME = "Sherlock".freeze
    INTEGRATON_VERSION = "1.0.0".freeze

    BATCH_SIZE = 100

    attr_reader :write_key

    def initialize(write_key)
      @write_key = write_key
    end

    def batch(requests, connection_history_id = nil, scope = "")
      connection_history = ConnectionHistory.find_by_id(connection_history_id)
      requests.each_slice(BATCH_SIZE).each do |slice|
        response = post("v1/batch", {
          batch: slice,
          context: context
        })
        response.success? ? (scope == "user" ? connection_history.upsert_successful_contacts(slice.length) : connection_history.upsert_successful_accounts(slice.length)) : nil
      end
    end
    def send_data(data)
      response = connection.post(data[:url], data[:body])
    end
    private

      def context
        {
          integration: {
            name: INTEGRATION_NAME,
            version: INTEGRATON_VERSION
          }
        }
      end

      def log(message, level = :info)
        Rails.logger.send(level, "Segment: #{message}")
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
          conn.basic_auth(write_key, "")
          conn.use FaradayMiddleware::Mashify
          conn.use Faraday::Response::ParseJson
          #conn.response :logger, ::Logger.new(STDOUT), bodies: true
          conn.adapter Faraday.default_adapter
        end
      end
  end
end
