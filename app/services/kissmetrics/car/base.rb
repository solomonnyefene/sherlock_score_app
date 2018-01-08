module Kissmetrics
  module CAR
    class Base < Kissmetrics::JWTService
      def self.uri
        ENV['CORE_APP_RAILS_URI']
      end
    end
  end
end
