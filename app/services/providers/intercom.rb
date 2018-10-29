module Providers
  class Intercom
    API_URL = 'https://api.intercom.io'.freeze

    attr_reader :access_token

    def initialize(access_token)
      @access_token = access_token
    end

    def update_user(user)
      log([
        'msg="Sending user update request"',
        "json=#{user.to_json}"
      ].join(' '))

      post('/users', user)
    end

    def update_company(group)
      log([
        'msg="Sending company update request"',
        "json=#{group.to_json}"
      ].join(' '))

      post('/companies', group)
    end

    private

    def log(message, level = :info)
      Rails.logger.send(level, "Providers::Intercom: #{message}")
    end

    def post(path, params = {}, headers = {})
      request(:post, path, params, headers)
    end

    def request(method, path, params = {}, headers = {})
      response = connection.send(method) do |request|
        request.path = path
        request.headers['Content-Type'] = 'application/json'
        request.headers['Accept'] = 'application/json'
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
        conn.authorization :Bearer, access_token
        conn.use FaradayMiddleware::Mashify
        conn.use Faraday::Response::ParseJson
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
