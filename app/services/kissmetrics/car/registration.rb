module Kissmetrics
  module CAR
    class Registration < Kissmetrics::CAR::Base
      REGISTRATION_ENDPOINT = '/app/score_app/registrations'.freeze

      def self.create!(timezone: 'UTC')
        log 'Registering new Score user with Kissmetrics.'
        raw_response = post(REGISTRATION_ENDPOINT, { timezone: timezone })

        Kissmetrics::CAR::Response.new(raw_response)
      end
    end
  end
end
