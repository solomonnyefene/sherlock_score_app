module Providers
  class Slack
    API_URL = 'https://slack.com'.freeze

    attr_reader :config
    attr_reader :credentials

    def initialize(config, credentials)
      @config = config
      @credentials = credentials
    end

    def send_message(message)
      post('/api/chat.postMessage', message.merge({
        token: credentials['access_token'],
      }))
    end

    def fetch_channels
      post('/api/channels.list', {
        token: credentials['access_token'],
        exclude_members: true,
        exclude_archived: true
      })
    end

    private

    def log(message, level = :info)
      Rails.logger.send(level, "Slack: #{message}")
    end

    def post(path, params = {}, headers = {})
      request(:post, path, params, headers)
    end

    def request(method, path, params = {}, headers = {})
      response = connection.send(method) do |request|
        request.path = path
        request.headers['Content-Type'] = 'application/x-www-form-urlencoded'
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
        conn.request  :url_encoded
        conn.use FaradayMiddleware::Mashify
        conn.use Faraday::Response::ParseJson
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
