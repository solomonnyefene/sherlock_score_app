module Slackbot
  module Helpers
    module TagHelpers
      BLUE = '#3AA3E3'.freeze

      def button(name:, text:, value:)
        {
          type: 'button',
          name: name,
          text: text,
          value: value
        }
      end

      def button_list(id:, name:, text: '', color: BLUE, options: [])
        {
          text: text,
          fallback: 'Upgrade your Slack client to use messages like these.',
          callback_id: id,
          color: color,
          attachment_type: 'default',
          actions: options.map { |option| button(name: name, **option) }
        }
      end
    end
  end
end
