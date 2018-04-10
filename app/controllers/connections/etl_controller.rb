module Connections
  class EtlController < ApplicationController
    SEGMENT_API_URL = 'https://api.segment.io'.freeze

    skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183
    after_action :track_events, only: :refresh

    def refresh
      product.scores.map do |score|
        SegmentRunnerWorker.perform_async(
          product.id,
          score.id
        )
      end

      head :ok
    end

    private

    def product
      @product = Product.includes(:scores, :segments).find(params[:product_id])
    end

    def users
      product.account.users
    end

    def track_events
      requests = users.map do |user|
        {
          type: 'track',
          userId: user.email,
          event: 'Received Data',
          context: {
            library: {
              name: "sherlock-app-server",
              version: "1.0.0"
            },
          }
        }
      end

      post('v1/batch', {
        batch: requests
      })
    end

    def post(path, params = {}, headers = {})
      req(:post, path, params, headers)
    end

    def req(method, path, params = {}, headers = {})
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
      @connection ||= Faraday.new(url: SEGMENT_API_URL) do |conn|
        conn.request :json
        conn.basic_auth(ENV['SEGMENT_WRITE_KEY'], '')
        conn.use FaradayMiddleware::Mashify
        conn.use Faraday::Response::ParseJson
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
