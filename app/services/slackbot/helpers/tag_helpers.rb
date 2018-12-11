require 'digest/md5'
require 'active_support'

module Slackbot
  module Helpers
    module TagHelpers
      include ActionView::Helpers::DateHelper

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

      def user_card(user_info, activity_info, trait_info)
        username = user_info[:email] || user_info[:tracking_id]
        {
          text: "Ultimately the truth will reveal itself. I believe this is the result for which you search:",
          attachments: [
            {
              fallback: FALLBACK,
              color: GREY,
              thumb_url: gravatar_for(username),
              title: username,
              text: [
                user_score_text(user_info),
                user_trait_text(trait_info),
                event_activity_text(activity_info)
              ].join("\n\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }.compact
          ]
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

      def to_score(value)
        (value.to_f * 100).round(1)
      end

      def user_score_text(info)
        return '' unless info

        "Score: #{bold(to_score(info[:score]))} #{bold(change(info[:score_change]))}"
      end

      def event_activity_text(info)
        return '' unless info.present?

        lookback = score&.lookback || 7
        lookback_days = italics("(last #{lookback} days)")
        header = "#{bold('Activity')} #{lookback_days}\n"

        info.reduce(header) do |memo, (event, count)|
          memo += "#{event}: #{count} #{'time'.pluralize(count)}\n"
        end
      end

      def user_trait_text(info)
        return '' unless info.present?

        Time.use_zone(product.timezone) do
          tenure = time_ago_in_words(Time.at((info[:tenure] || 1000) / 1000))
          last_seen = time_ago_in_words(Time.at((info[:last_seen] || 1000) / 1000))

          [
            "Segments: #{info[:segments].present? ? info[:segments] : 'N/A'}",
            "Tenure: #{info[:tenure] ? tenure: 'N/A'}",
            "Last seen: #{info[:last_seen] ? last_seen : 'N/A'}"
          ].join("\n")
        end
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
