module Providers
  module Slack
    module Flows
      class Daily < Base


        DEFAULT_QUANTILE_COLORS = [
          '#62C19F',
          '#4D92DE',
          '#F2E248',
          '#F2A941',
          '#EBEBEB'
        ].freeze

        attr_reader :result

        # Kicks off the first message.
        def start_flow(channel_id, result)
          @result = result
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
          count = result['diffs'].reduce(0) { |sum, segment| sum + segment['joined'].length }

          {
            channel: @channel_id,
            mrkdwn: true,
            text: "What's up, Holmes! *#{count}* users have entered a new *#{result['score_name']}* segment today.",
            attachments: Oj.generate([
              *daily_segment_attachments,
              daily_action_attachment
            ])
          }
        end

        def daily_segment_attachments
          header = nil

          result['diffs'].select do |diff|
            diff['joined'].length > 0
          end.sort_by do |diff|
            segment = ::Segment.find(diff['segment_id'])
            segment.scope
          end.map do |diff|
            segment = ::Segment.find(diff['segment_id'])
            value = "*#{segment.name}*: #{diff['joined'].length} users"

            if header != segment.scope
              value = "*#{segment.scope.upcase} SEGMENTS*\n" + value
              header = segment.scope
            end

            {
              mrkdwn_in: ['fields'],
              color: quantile_color(segment),
              fields: [{
                value: value,
                short: true
              }]
            }
          end
        end

        def daily_action_attachment
          {
              "fallback": 'Want to know more about these users?',
              "title": 'Want to know more about these users?',
              "callback_id": "daily:#{result['score_id']}",
              "color": '#F4F4F4',
              "attachment_type": 'default',
              "actions": [
                  {
                      "name": 'list',
                      "text": 'List by segment',
                      "type": 'button',
                      "value": 'list_by_segment'
                  }
              ]
          }
        end

        def quantile_color(segment)
          if segment.kind === 'default'
            DEFAULT_QUANTILE_COLORS[segment.default_segment_id]
          else
            '#f7f9fc'
          end
        end
      end
    end
  end
end
