require 'digest/md5'

module Slackbot
  module Helpers
    module TagHelpers
      BLUE = '#3AA3E3'.freeze
      GREEN = '#2EB886'.freeze
      GREY = '#E3E4E6'.freeze

      def no_results
        { text: 'No results.' }
      end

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

      def bold(text)
        "*#{text}*"
      end

      def italics(text)
        "_#{text}_"
      end

      def strike(text)
        "~#{text}~"
      end

      def code(text)
        "`#{text}`"
      end

      def pre(text)
        "```#{text}```"
      end

      def change(value)
        prefix = value.to_f > 0 ? '+' : ''

        "(#{prefix}#{to_score(value)})"
      end

      def percentage(value)
        "#{(value.to_f * 100).round(1)}%"
      end

      def to_score(value)
        (value.to_f * 100).round(1)
      end

      def column_headers(columns = [])
        bold(columns.join(' | '))
      end

      def list_item(value: '', score: 0, score_change: 0)
        [value, score_text(score: score, score_change: score_change)].join(' ')
      end

      def score_text(score: 0, score_change: 0)
        "#{bold(to_score(score))} #{change(score_change)}"
      end

      def link_tag(text: '', url: '')
        "<#{url}|#{text}>"
      end

      def gravatar_for(email)
        if email.include?('@')
          hash = Digest::MD5.hexdigest(email.to_s.downcase)

          "https://www.gravatar.com/avatar/#{hash}"
        end
      end

      def user_link(score_id, user_id)
        "#{ENV['APP_ROOT']}/scores/#{score_id}/users/#{user_id}"
      end

      def account_link(score_id, account_id)
        "#{ENV['APP_ROOT']}/scores/#{score_id}/accounts/#{account_id}"
      end
    end
  end
end
