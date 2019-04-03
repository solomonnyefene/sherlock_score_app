require 'active_support'

module Slackbot
  module Helpers
    module AccountViewHelpers
      include ActionView::Helpers::DateHelper

      def account_card(account_info, activity_info, user_list_info)
        {
          text: "Ultimately the truth will reveal itself. I believe this is the result for which you search:",
          attachments: [
            {
              fallback: 'Upgrade your Slack client to use messages like these.',
              color: '#E3E4E6',
              title: account_info[:name],
              text: [
                account_trait_text(account_info),
                account_user_list_text(user_list_info),
                account_event_activity_text(activity_info)
              ].join("\n\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }.compact
          ]
        }
      end

      def account_trait_text(info)
        lines = []

        lines << "Score: #{bold(to_score(info[:score]))} #{change(info[:score_change])}"

        lines << "Activation rate: #{percentage(info[:activation_rate])}"

        lines << "Adoption rate - ever: #{percentage(info[:adoption_rate_overall])}"
        adoption_period = info[:lookback] == 1 ? 'day' : "#{info[:lookback]} days"
        lines << "Adoption rate - last #{adoption_period}: #{percentage(info[:adoption_rate_recent])}"

        if info[:last_seen] == 0
          lines << "Last active: today"
        elsif info[:last_seen]
          lines << "Last active: #{time_ago_in_words(info[:last_seen])} ago"
        else
          lines << "Last active: #{italics('Unknown')}"
        end

        if info[:first_seen]
          lines << "Tenure: #{time_ago_in_words(Time.at(info[:first_seen] / 1000))}"
        else
          lines << "Tenure: #{italics('Unknown')}"
        end

        if info[:segments].present?
          lines << "Segments: #{info[:segments]}"
        else
          lines << "Segments: #{italics('None')}"
        end

        lines.join("\n")
      end

      def account_user_list_text(user_list)
        return '' unless user_list.present?

        user_list.reduce("#{bold('Top users')}\n") do |memo, user_info|
          info = user_info.symbolize_keys

          memo += [
            link_tag(
              url: user_link(score.id, info[:id]),
              text: info[:email] || info[:tracking_id]
            ),
            bold(to_score(info[:score])),
            change(info[:score_change]),
          ].join(' ') + "\n"
        end
      end

      def account_event_activity_text(activity_info)
        return '' unless activity_info.present?

        header = "#{bold('Top activity')} #{italics("(last 7 days)")}\n"

        activity_info.reduce(header) do |memo, record|
          event_info = record.symbolize_keys
          count = event_info[:count].to_i

          memo += " - #{event_info[:name]}: #{count} #{'time'.pluralize(count)}\n"
        end
      end
    end
  end
end
