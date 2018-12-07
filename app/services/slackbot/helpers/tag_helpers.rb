require 'digest/md5'

module Slackbot
  module Helpers
    module TagHelpers
      BLUE = '#3AA3E3'.freeze
      GREEN = '#2EB886'.freeze
      GREY = '#E3E4E6'.freeze
      FALLBACK = 'Upgrade your Slack client to use messages like these.'.freeze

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
          fallback: FALLBACK,
          callback_id: id,
          color: color,
          attachment_type: 'default',
          actions: options.map { |option| button(name: name, **option) }
        }
      end

      def user_card(user_info, activity_info)
        username = user_info[:email] || user_info[:tracking_id]

        {
          fallback: FALLBACK,
          color: GREY,
          title: username,
          thumb_url: gravatar_for(username),
          text: [
            user_score_text(user_info),
            event_activity_text(activity_info)
          ].join("\n\n"),
          mrkdwn: true,
          mrkdwn_in: ['text'],
        }.compact
      end

      def bold(text)
        "*#{text}*"
      end

      def italic(text)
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
        prefix = value > 0 ? '+' : ''

        "(#{prefix}#{value})"
      end

      def user_score_text(info)
        return '' unless info

        "Score: #{bold(info[:score])} #{bold(change(info[:score_change]))}"
      end

      def event_activity_text(info)
        return '' unless info

        activity.each_with_object(bold("ACTIVITY \n")) do |(event, count), memo|
          memo += " - #{event}: #{count}\n"
        end
      end

      def gravatar_for(email)
        if email.include?('@')
          hash = Digest::MD5.hexdigest(email.to_s.downcase)

          "https://www.gravatar.com/avatar/#{hash}"
        end
      end

      def user_link(score_id, user_id)
        "https://app.sherlockscore.com/scores/#{score_id}/users/#{user_id}"
      end

      def account_link(score_id, account_id)
        "https://app.sherlockscore.com/scores/#{score_id}/accounts/#{account_id}"
      end
    end
  end
end
