require 'active_support'

module Slackbot
  module Helpers
    module UserViewHelpers
      include ActionView::Helpers::DateHelper

      def user_card(user_info, activity_info)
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
                user_trait_text(user_info),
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
        header = "#{bold('Top activity')} #{lookback_days}\n"

        info.reduce(header) do |memo, (event, count)|
          memo += " - #{event}: #{count} #{'time'.pluralize(count)}\n"
        end
      end

      def user_trait_text(info)
        return '' unless info.present?

        Time.use_zone(product.timezone) do
          messages = []

          messages << "Score: #{score_text(score: info[:score], score_change: info[:score_change])}"

          messages << "Activation rate: #{percentage(info[:activation_rate])}"

          messages << "Adoption rate - ever: #{percentage(info[:adoption_rate_overall])}"
          adoption_period = info[:lookback] == 1 ? 'day' : "#{info[:lookback]} days"
          messages << "Adoption rate - last #{adoption_period}: #{percentage(info[:adoption_rate_recent])}"

          if info[:last_seen] == 0
            messages << "Last active: today"
          elsif info[:last_seen]
            messages << "Last active: #{time_ago_in_words(info[:last_seen])} ago"
          else
            messages << "Last active: #{italics('Unknown')}"
          end

          if info[:first_seen]
            messages << "Tenure: #{time_ago_in_words(Time.at(info[:first_seen] / 1000))}"
          else
            messages << "Tenure: #{italics('Unknown')}"
          end

          if info[:segments].present?
            messages << "Segments: #{info[:segments]}"
          else
            messages << "Segments: #{italics('None')}"
          end

          messages.join("\n")
        end
      end
    end
  end
end
