module Kissmetrics
  module CAR
    class Base < Kissmetrics::JWTService
      def self.uri
        ENV['CORE_APP_RAILS_URI']
      end

      def self.request(verb, path, params = {}, headers = {})
        Kissmetrics::CAR::Response.new(super(verb, path, params, headers))
      end
    end
  end
end
