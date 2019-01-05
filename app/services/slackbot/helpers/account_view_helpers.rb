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
                account_score_text(account_info),
                account_user_list_text(user_list_info),
                account_event_activity_text(activity_info)
              ].join("\n\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }.compact
          ]
        }
      end

      def account_score_text(info)
        "Score: #{bold(to_score(info[:score]))} #{change(info[:score_change])}"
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
          count = event_info[:total_events].to_i

          memo += " - #{event_info[:name]}: #{count} #{'time'.pluralize(count)}\n"
        end
      end
    end
  end
end
