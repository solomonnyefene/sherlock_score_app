# frozen_string_literal: true

class Gatekeeper
  # Public: An adapter for Flipper
  class FlipperAdapter
    def self.disable(feature_name, *args)
      feature(feature_name).disable(*args)
    end

    def self.enable(feature_name, *args)
      feature(feature_name).enable(*args)
    end

    def self.enabled?(feature_name, *args)
      feature(feature_name).enabled?(*args)
    end

    def self.feature(feature_name)
      FLIPPER[feature_name]
    end
    private_class_method :feature
  end
end
