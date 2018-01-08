module Kissmetrics
  module CAR
    class Segments < Kissmetrics::CAR::Base
      def self.for(product)
        log "Requesting segments from Kissmetrics. #{product.to_logfmt}"
        raw_response = get(path_for(product))

        Kissmetrics::CAR::Response.new(raw_response)
      end

      def self.path_for(product)
        "/app/score_app/products/#{product.km_product_id}/segments"
      end
    end
  end
end
