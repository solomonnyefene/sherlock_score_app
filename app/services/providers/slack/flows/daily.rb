module Providers
  module Slack
    module Flows
      class Daily < Base

        QUANTILE_NAMES = [
          'Least Engaged', # 0 - 24
          'Passive', # 25 - 49
          'Engaged', # 50 - 74
          'Most Engaged' # 75 -100
        ].freeze
        QUANTILE_COLORS = [
          '#EBEBEB',
          '#F2A941',
          '#F2E248',
          '#4D92DE',
          '#62C19F'
        ]
        SCORE_RANGES = [
          '0 - 24',
          '25 - 49',
          '50 - 74',
          '75 - 100'
        ].freeze


        attr_reader :diff_result

        # Kicks off the first message.
        def start_flow(channel_id, diff_result)
          @diff_result = diff_result
          @channel_id = channel_id

          api.send_message daily_message
        end

        # Handles any responses in this flow.
        def handle_response
          case action
          when 'list_by_segment'
            api.send_ephemeral_message ListBySegment.start_message(
              channel_id: channel_id,
              user_id: user_id,
              score_id: score_id
            )
          end
        end

        def daily_message
          count = diff_result['total_users']
          noun = count == 1 ? 'person' : 'people'
          verb = count == 1 ? 'is' : 'are'

          {
            channel: @channel_id,
            mrkdwn: true,
            text: "What's up, Holmes! *#{count} <https://sherlock.ai|#{diff_result['score_name']}>* have new scores today.",
            attachments: Oj.generate([
              *daily_segment_attachments,
              daily_action_attachment
            ])
          }
        end

        def daily_segment_attachments
          diff_result['segments'].map do |segment|
            {
              mrkdwn_in: ["fields"],
              color: QUANTILE_COLORS[segment['quantile']],
              fields: [{
                value: "*#{segment['name']}*: #{segment['users'].length} users",
                short: true
              }]
            }
          end
        end

        def daily_action_attachment
          {
              "fallback": "Want to know more about these users?",
              "title": "Want to know more about these users?",
              "callback_id": "daily:#{diff_result['score_id']}",
              "color": "#F4F4F4",
              "attachment_type": "default",
              "actions": [
                  {
                      "name": "list",
                      "text": "List by segment",
                      "type": "button",
                      "value": "list_by_segment"
                  }
              ]
          }
        end
      end
    end
  end
end
