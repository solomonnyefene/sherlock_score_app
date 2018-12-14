require 'active_support'

module Slackbot
  module Helpers
    module UserViewHelpers
      include ActionView::Helpers::DateHelper

      def user_card(user_info, activity_info, trait_info)
        username = user_info[:email] || user_info[:tracking_id]
        {
          text: "Ultimately the truth will reveal itself. I believe this is the result for which you search:",
          attachments: [
            {
              fallback: 'Upgrade your Slack client to use messages like these.',
              color: '#E3E4E6',
              thumb_url: gravatar_for(username),
              title: username,
              text: [
                "Score: #{score_text(score: user_info[:score], score_change: user_info[:score_change])}",
                user_trait_text(trait_info),
                event_activity_text(activity_info)
              ].join("\n\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }.compact
          ]
        }
      end

      def event_activity_text(info)
        return '' unless info.present?

        lookback = score&.lookback || 7
        lookback_days = italics("(last #{lookback} days)")
        header = "#{bold('Activity')} #{lookback_days}\n"

        info.reduce(header) do |memo, (event, count)|
          memo += " - #{event}: #{count} #{'time'.pluralize(count)}\n"
        end
      end

      def user_trait_text(info)
        return '' unless info.present?

        Time.use_zone(product.timezone) do
          messages = []

          if info[:segments].present?
            messages << "Segments: #{info[:segments]}"
          else
            messages << "Segments: No segments."
          end

          if info[:tenure]
            messages << "Tenure: #{time_ago_in_words(Time.at(info[:tenure] / 1000))}"
          else
            messages << "Tenure: Unknown ¯\\_(ツ)_/¯"
          end

          if info[:last_seen] == 0
            messages << "Last active: today"
          elsif info[:last_seen]
            messages << "Last active: #{time_ago_in_words(info[:last_seen])} ago"
          else
            messages << "Last active: Unknown ¯\\_(ツ)_/¯"
          end

          messages.join("\n")
        end
      end
    end
  end
end
