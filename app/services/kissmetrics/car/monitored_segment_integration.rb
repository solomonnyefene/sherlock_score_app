module Kissmetrics
  module CAR
    class MonitoredSegmentIntegration < Kissmetrics::CAR::Base
      MSI_ENDPOINT = '/app/score_app/monitored_segment_integrations'.freeze

      def self.create!(params = {})
        log 'Creating new Monitored Segment Integration with Kissmetrics.'
        raw_response = post(MSI_ENDPOINT, params)

        Kissmetrics::CAR::Response.new(raw_response)
      end

      def self.update!(params = {})
        log 'Updating a Monitored Segment Integration with Kissmetrics.'
        raw_response = put(MSI_ENDPOINT, params)

        Kissmetrics::CAR::Response.new(raw_response)
      end

      def self.delete!(id)
        log "Deleting Monitored Segment Integration #{id} from Kissmetrics."
        raw_response = delete("#{MSI_ENDPOINT}/#{id}")

        Kissmetrics::CAR::Response.new(raw_response)
      end

      def self.for(product_id)
        log 'Getting Monitored Segment Integrations from Kissmetrics.'
        raw_response = get(MSI_ENDPOINT, { product_id: product_id })

        Kissmetrics::CAR::Response.new(raw_response)
      end
    end
  end
end
