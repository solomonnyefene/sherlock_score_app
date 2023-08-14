module Intercom
  # Public: Renders a spacer component for Intercom Inbox.
  #
  #         We use the spacer as a way of separating other components
  #         and making them easier to read.
  class Spacer < Base
    def initialize(size = "s")
      @size = size
    end

    def render
      {
        size: size,
        type: "spacer"
      }
    end

    private

      attr_accessor :size
  end
end
