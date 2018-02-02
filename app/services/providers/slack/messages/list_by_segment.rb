module Providers
  module Slack
    module Messages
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
            respond_with_url response_url, user_list_message
          elsif action.include? 'next_page'
            respond_with_url response_url, user_list_message
          elsif action.include? 'prev_page'
            respond_with_url response_url, user_list_message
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
          response = respond_with_url response_url, {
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
          @user_list_results ||= user_list_query.as_json
        end

        def user_list_query
          ceil = CEILINGS_BY_SEGMENT.fetch(segment)
          puts ceil
          db.query(%[
            SELECT
              scores.user_id as id,
              scores.old as old_score,
              scores.new as new_score,
              CASE
               WHEN utrv.trait_name = 'email' THEN utrv.last_value
              END as email,
              CASE
                WHEN utrv.trait_name = 'username' THEN utrv.last_value
              END as username,
              CASE
                WHEN utrv.trait_name = 'name' THEN utrv.last_value
              END as name
            FROM (
              SELECT
                uec.user_id as user_id,
                LEAST(SUM(
                  CASE
                    WHEN uec.days_ago > 0
                    THEN uec.score
                    ELSE 0
                  END
                ) / #{threshold}, 1) as old,
                LEAST(SUM(
                  CASE
                    WHEN uec.days_ago < #{lookback}
                    THEN uec.score
                    ELSE 0
                  END
                ) / #{threshold}, 1) as new
              FROM #{db_name}.user_event_scores uec
              WHERE uec.days_ago <= #{lookback}
              GROUP BY uec.user_id
            ) scores
            JOIN #{db_name}.user_traits_resolved_values utrv
              ON utrv.user_id = scores.user_id
                AND utrv.trait_name IN ('email', 'username', 'name')
            WHERE CEIL(scores.new * 4) = #{ceil}
            ORDER BY new_score DESC, username DESC, name DESC, email DESC
          ].squish).as_json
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
