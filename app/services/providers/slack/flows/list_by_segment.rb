module Providers
  module Slack
    module Flows
      class ListBySegment < Base

        CEILINGS_BY_SEGMENT = {
          "inactive" => 0,
          "least_engaged" => 1,
          "passive" => 2,
          "engaged" => 3,
          "most_engaged" => 4
        }

        # Handles any responses in this flow.
        def handle_response
          if ['inactive', 'least_engaged', 'passive', 'engaged', 'most_engaged'].include? action
            api.respond_with_url response_url, user_list_message
          elsif action.include? 'next_page'
            api.respond_with_url response_url, user_list_message
          elsif action.include? 'prev_page'
            api.respond_with_url response_url, user_list_message
          elsif action === 'clear_list'
            delete_user_list_message
          end
        end

        # Static so other flows can kick of this flow.
        def self.start_message(channel_id: nil, user_id: nil, score_id: nil)
          {
            channel: channel_id,
            user: user_id,
            text: "Let's do this, <@#{user_id}>!",
            attachments: Oj.generate([{
                "fallback": "Which segment do you want a list of people for?",
                "title": "Which segment do you want a list of people for?",
                "callback_id": "list_by_segment:#{score_id}",
                "color": "#F4F4F4",
                "attachment_type": "default",
                "actions": [
                    {
                      "name": "most_engaged",
                      "text": "Most Engaged",
                      "type": "button",
                      "value": "most_engaged"
                    },
                    {
                      "name": "engaged",
                      "text": "Engaged",
                      "type": "button",
                      "value": "engaged"
                    },
                    {
                      "name": "passive",
                      "text": "Passive",
                      "type": "button",
                      "value": "passive"
                    },
                    {
                      "name": "least_engaged",
                      "text": "Least Engaged",
                      "type": "button",
                      "value": "least_engaged"
                    },
                    {
                        "name": "inactive",
                        "text": "Inactive",
                        "type": "button",
                        "value": "inactive"
                    }
                ]
            }])
          }
        end

        def user_list_message
          puts changed_user_list
          attachment_text = has_next_page? ? "There's more users, my friend." : "That's the end of this party."
          {
            "response_type": "ephemeral",
            "replace_original": true,
            text: "Here are today's #{changed_user_list.length} *#{segment.humanize.titleize}* users.",
            attachments: [{
                "color": "#62C19F",
                "attachment_type": "default",
                mrkdwn_in: ["fields"],
                "fields": user_list_fields_by_segment
            },
            {
              "fallback": attachment_text,
              "text": attachment_text,
              "callback_id": "list_by_segment:#{score_id}",
              "color": "#EBEBEB",
              "attachment_type": "default",
              "actions": [
                prev_page_action,
                next_page_action,
                {
                  "name": "no",
                  "text": "No thanks",
                  "type": "button",
                  "value": "clear_list"
                }
              ]
            }
            ]
          }
        end

        def prev_page_action
          return unless has_prev_page?

          {
            "name": "prev_page",
            "text": "Prev 10 users",
            "type": "button",
            "value": "#{segment}:prev_page:#{prev_offset}"
          }
        end

        def next_page_action
          return unless has_next_page?

          {
            "name": "next_page",
            "text": "Next 10 users",
            "type": "button",
            "value": "#{segment}:next_page:#{next_offset}"
          }
        end

        def delete_user_list_message
          response = api.respond_with_url response_url, {
            "response_type": "ephemeral",
            "replace_original": true,
            text: "Cool, I'm not an analytics tool."
          }
        end

        private

        def user_list_fields_by_segment
          changed_user_list.slice(offset, 10).each_with_index.map do |user, i|
            puts user
            display_name = user['username'] || user['name'] || user['email']
            old_score = (user['old_score'] * 100.0).round(1)
            new_score = (user['new_score'] * 100.0).round(1)

            score_diff = new_score - old_score
            abs_change = score_diff.abs.round(1)
            verb = score_diff < 0 ? '-' : '+'

            {
              value: "*<https://sherlock-preview-server.herokuapp.com/user/#{user['id']}|#{display_name}>* *#{new_score}* (#{verb}#{abs_change} points)",
              short: false
            }
          end
        end

        def changed_user_list
          @changed_user_list ||=  user_list.select do |user|
            user['old_score'] != user['new_score']
          end
        end

        def user_list
          @user_list_results ||= db.active_users_with_history(
            lookback: lookback,
            limit: 18446744073709551615,
            offset: next_offset
          )
        end

        def has_prev_page?
          prev_offset >= 0
         end

        def has_next_page?
          next_offset <= changed_user_list.length
        end

        def segment
          action.split(':').first
        end

        def offset
          action.split(':').third.to_i || 0
        end

        def prev_offset
          offset - 10
        end

        def next_offset
          offset + 10
        end
      end
    end
  end
end
