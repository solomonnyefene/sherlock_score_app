module Kissmetrics
  module CAR
    class ScoreProducts < Kissmetrics::CAR::Base

      SCORE_PRODUCTS_ENDPOINT = 'app/score_app/score_products'.freeze

      def self.update!(km_product_id:, **params)
        log 'Updating score product with Kissmetrics.'
        raw_response = put("#{SCORE_PRODUCTS_ENDPOINT}/#{km_product_id}", params)

        Kissmetrics::CAR::Response.new(raw_response)
      end
    end
  end
end
