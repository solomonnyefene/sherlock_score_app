require_relative './qapi_errors'

module Kissmetrics
  class QAPI
    attr_reader :product

    def initialize(product:)
      @product = product
    end

    def validate(type:, params:)
      post('/v3/queries/validate', {
        product_id: product.km_product_id,
        query_type: type,
        query_params: params
      })
    end

    private

    def log(message, level = :info)
      Rails.logger.send(level, "QAPI: #{message}")
    end

    def post(path, params = {}, headers = {})
      request(:post, path, params, headers)
    end

    def request(method, path, params = {}, headers = {})
      response = connection.send(method) do |request|
        request.path = path
        request.headers['User-Agent'] = ENV['SCORE_APP_USER_AGENT']
        request.headers['Authorization'] = "Bearer #{product.km_auth_token}"
        request.headers['Content-Type'] = 'application/json'
        request.headers.merge(headers)
        request.body = Oj.dump(params, mode: :compat)
      end

      response.body
    rescue Faraday::ParsingError => e
      log("#{method.to_s.upcase} #{path}: #{e}", :error)

      raise
    end

    def connection
      @connection ||= Faraday.new(url: ENV['KM_QUERY_API_URI']) do |conn|
        conn.request :json
        conn.use Kissmetrics::QAPI::RaiseHttpException
        conn.use FaradayMiddleware::Mashify
        conn.use Faraday::Response::ParseJson
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
