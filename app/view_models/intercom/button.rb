module Intercom
  # Public: Provides the code for a Button component.
  #
  #         We default to the link button styling in our Inbox
  #         app as we don't intend for the actions in the app to be
  #         of primary importance to people.
  class Button < Base
    def initialize(id:, label:, style: nil, url: nil)
      @id = id
      @label = label
      @style = style || "link"
      @url = url
      validate
    end

    def render
      {
        action: action,
        id: id,
        label: label,
        style: style,
        type: "button"
      }
    end

    private

      attr_accessor :id, :label, :style, :url

      def action
        return { type: "submit" } unless url
        {
          type: "url",
          url: url
        }
      end

      def validate
        raise "label is required" unless label
        raise "ID is required" unless id
        raise "style must be one of: #{valid_styles.join(', ')}" unless valid_styles.include?(style)
      end

      def valid_styles
        %w[link primary secondary]
      end
  end
end
