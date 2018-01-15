module Kissmetrics
  module CAR
    class Segments < Kissmetrics::CAR::Base
      def self.all!(km_product_id: nil)
        log "Requesting segments from Kissmetrics. km_product_id=#{km_product_id}"
        get(path_for(km_product_id: km_product_id))
      end

      # TODO: Need to run filter validation prior to saving
      def self.create!(km_product_id: nil, **params)
        log "Creating segment in Kissmetrics. km_product_id=#{km_product_id}"
        path = path_for(km_product_id: km_product_id)
        post(path, params)
      end

      # TODO: Need to run filter validation prior to saving
      def self.update!(km_product_id: nil, **params)
        log "Creating segment in Kissmetrics. km_product_id=#{km_product_id}"
        path = path_for(km_product_id: km_product_id, id: params[:id])
        put(path, params)
      end

      def self.destroy!(km_product_id: nil, **params)
        log "Creating segment in Kissmetrics. km_product_id=#{km_product_id}"
        delete(path_for(km_product_id: km_product_id, id: params[:id]))
      end

      def self.path_for(km_product_id: nil, id: nil)
        "/app/score_app/products/#{km_product_id}/segments/#{id}".chomp("\/")
      end
    end
  end
end
