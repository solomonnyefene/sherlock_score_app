module Intercom
  # Public: This provides a dropdown component for use with Intercom Inbox.
  #
  #         It includes the requirements specified in the docs as validations
  #         to ensure that we don't accidentally create an invalid component
  #         as the error messages we get from Intercom are a generic 'Something
  #         went wrong'.
  #
  #         Notably, a dropdown must have an array of options to display and they
  #         must be between 2 and 10 of them.
  #
  #         Trying to render a component with a single option will work in their
  #         online CanvasKit builder but result in the generic error message when
  #         applied in the actual widget.
  #
  #         Also, our default implementation is to submit a new request every time
  #         a new selection is made.
  class Dropdown < Base
    def initialize(id:, options:, value: nil)
      @id = id
      self.options = options
      self.value = value
      validate
    end

    def render
      {
        action: {
          type: "submit"
        },
        id: id,
        options: options,
        type: "dropdown",
        value: value
      }
    end

    private

      attr_accessor :id
      attr_reader :options, :value

      def options=(param)
        @options = param&.map do |option|
          { id: option[:id].to_s, text: option[:text], type: "option" }
        end
      end

      def value=(param)
        @value = if param
          param.to_s
                 else
                   options && options.first[:id]
        end
      end

      def validate
        raise "ID is required" unless id
        raise "options are required" unless options
        raise "options requires a minimum of #{MIN_OPTIONS} items" if options.size < MIN_OPTIONS
        raise "options accepts a maximum of #{MAX_OPTIONS} items" if options.size > MAX_OPTIONS
      end

      MAX_OPTIONS = 10
      MIN_OPTIONS = 2
  end
end
