module Kissmetrics
  class QAPI
    class Error < StandardError; end
    class BadRequest < ::Kissmetrics::QAPI::Error; end
    class RaiseHttpException < Faraday::Middleware
      DELIMITER = '; '.freeze

      def call(env)
        @app.call(env).on_complete do |response|
          error = if response[:body].is_a?(Hash) && response[:body][:messages]
                    response[:body][:messages].join(DELIMITER)
                  else
                    response[:body].to_s
                  end

          case response[:status].to_i
          when 400
            raise(::Kissmetrics::QAPI::BadRequest, error)
          when 401...600
            raise(::Kissmetrics::QAPI::Error, error)
          end
        end
      end
    end
  end
end

module Kissmetrics
  class QAPI
    attr_reader :product

    def initialize(product:)
      @product = product
    end

    def validate(type:, params:)
      post('/v3/queries/validate', {
        product_id: ENV['MOCK_PRODUCT_ID'] || product.km_product_id,
        query_type: type,
        query_params: params
      })
    end

    def create_monitored_segment(monitored_segment)
      post('/v3/monitored_segments', monitored_segment)
    end

    def update_monitored_segment(monitored_segment_id, updates)
      put("/v3/monitored_segments/#{monitored_segment_id}", updates)
    end

    def delete_monitored_segment(monitored_segment_id)
      delete("/v3/monitored_segments/#{monitored_segment_id}")
    end

    def get_monitored_segment(monitored_segment_id)
      get("/v3/monitored_segments/#{monitored_segment_id}")
    end

    def get_monitored_segments
      get("/v3/products/#{ENV['MOCK_PRODUCT_ID'] || product.km_product_id}/monitored_segments")
    end

    private

    def log(message, level = :info)
      Rails.logger.send(level, "QAPI: #{message}")
    end

    def get(path, params = {}, headers = {})
      request(:get, path, params, headers)
    end

    def post(path, params = {}, headers = {})
      request(:post, path, params, headers)
    end

    def put(path, params = {}, headers = {})
      request(:put, path, params, headers)
    end

    def delete(path, params = {}, headers = {})
      request(:delete, path, params, headers)
    end

    def request(method, path, params = {}, headers = {})
      response = connection.send(method) do |request|
        request.path = path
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
        conn.headers['Authorization'] = "Basic #{ENV['MOCK_PRODUCT_CREDENTIALS'] || product.km_auth_token}"
        conn.headers['User-Agent'] = ENV['SCORE_APP_USER_AGENT']
        conn.response :logger
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
