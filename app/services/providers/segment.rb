module Providers
  class Slack
    API_URL = 'https://api.segment.io'.freeze
    INTEGRATION_NAME = 'Sherlock'
    INTEGRATON_VERSION = '1.0.0'

    attr_reader :write_key

    def initialize(write_key)
      @write_key = config
    end

    def batch(requests, context = context)
      post('v1/batch', {
        batch: batch
        context: context
      })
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
        request.headers['Content-Type'] = 'application/json'
        request.headers['Authorization'] = Base64.encode64("#{write_key}:")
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
        conn.use FaradayMiddleware::Mashify
        conn.use Faraday::Response::ParseJson
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
