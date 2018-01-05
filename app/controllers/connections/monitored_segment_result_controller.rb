module Connections
  class MonitoredSegmentResultController < ApplicationController

    skip_before_action :verify_authenticity_token, :only => :index # per https://github.com/GeekPark/gpk_account/issues/183

    def index
      # Get `connection_manifests` for a MSI
      # Fanout.

      # Verify product.
      render_error status: 400, messages: ["Invalid product."] and return if product.nil?

      # Verify signature. This has to be second. If the product doesn't exist we can't
      # diff the signatures.
      render_error status: 400, messages: ["Invalid signature."] and return unless valid_signature?

      # Loop through the manifests in the connection config.
      connection_config.config.map do |type, config|
        klass = "#{ type }Worker".camelize.safe_constantize
        return unless klass

        klass.perform_async(product.id, config, payload.to_hash)
      end
    end

    private

    def product
      @product ||= Product.find_by_km_product_id(payload[:product_id])
    end

    def connection_config
      @connect_config ||= ConnectionConfig.find(payload[:parameters][:connection_config_id])
    end

    def payload
      params.permit(
        :product_id,
        :monitored_segment_id,
        :first_run,
        :event,
        :people => [:km_id, :identity, :properties, :timestamp],
        :parameters => [:score_id, :connection_config_id, :bucket]
      )
    end

    def valid_signature?
      request.headers["X-Kissmetrics-Signature"] === expected_signature
    end

    def expected_signature
      auth_token = Base64.decode64(product.km_auth_token)
      key, secret = auth_token.split(':')

      Digest::SHA256.hexdigest(key + request.body.read + secret)
    end
  end
end
