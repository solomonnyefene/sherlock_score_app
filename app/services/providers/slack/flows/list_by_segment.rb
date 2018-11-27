module Providers
  module Slack
    module Flows
      class ListBySegment < Base
        include ReportingDB::Snippets

        LIMIT = 10
        CEILINGS_BY_SEGMENT = {
          'least_engaged' => 1,
          'passive' => 2,
          'engaged' => 3,
          'most_engaged' => 4
        }.freeze

        # Handles any responses in this flow.
        def handle_response
          if action_name === 'segments_list'
            api.respond_with_url response_url, user_list_message
          elsif action_value.include? 'next_page'
            api.respond_with_url response_url, user_list_message
          elsif action_value.include? 'prev_page'
            api.respond_with_url response_url, user_list_message
          elsif action_value == 'clear_list'
            delete_user_list_message
          end
        end

        # Static so other flows can kick of this flow.
        def self.start_message(channel_id: nil, user_id: nil, score_id: nil, segments: [])
          {
            channel: channel_id,
            user: user_id,
            text: "Let's do this, <@#{user_id}>!",
            attachments: Oj.generate([{
              "fallback": 'Select a segment to see the new people in it',
              "title": 'Select a segment to see the new people in it',
              "callback_id": "list_by_segment:#{score_id}",
              "color": '#F4F4F4',
              "attachment_type": 'default',
              "actions": [{
                "name": "segments_list",
                "text": "Select segment",
                "type": "select",
                "data_source": "external"
              }]
            }])
          }
        end

        def user_list_message
          attachment_text = next_page? ? "There's more users, my friend." : "That's the end of this party."

          text =
            if total_users > 0
              "There are #{total_users} new #{segment.scope}s in #{segment.name} today"
            else
              "There are no new #{segment.scope}s in #{segment.name} today"
            end

          {
            "response_type": 'ephemeral',
            "replace_original": true,
            text: text,
            attachments: [{
              "color": '#62C19F',
              "attachment_type": 'default',
              mrkdwn_in: ['fields'],
              "fields": user_list_fields_by_segment
            },
            {
              "fallback": attachment_text,
              "text": attachment_text,
              "callback_id": "list_by_segment:#{score_id}",
              "color": '#EBEBEB',
              "attachment_type": 'default',
              "actions": [
                prev_page_action,
                next_page_action,
                {
                  "name": 'no',
                  "text": "Brilliant!",
                  "type": 'button',
                  "value": 'clear_list'
                }
              ]
            }
            ]
          }
        end

        def prev_page_action
          return unless prev_page?

          {
            "name": 'prev_page',
            "text": 'Prev 10 users',
            "type": 'button',
            "value": "#{segment.id}:prev_page:#{prev_offset}"
          }
        end

        def next_page_action
          return unless next_page?

          {
            "name": 'next_page',
            "text": 'Next 10 users',
            "type": 'button',
            "value": "#{segment.id}:next_page:#{next_offset}"
          }
        end

        def delete_user_list_message
          api.respond_with_url response_url, {
            "response_type": 'ephemeral',
            "replace_original": true,
            text: "Have a great day!"
          }
        end

        private

        def user_list_fields_by_segment
          user_list.map do |user|
            display_name = user['email'] ? user['email'] : user['tracking_id']
            old_score = user['score_yesterday'].to_f
            new_score = user['score'].to_f

            score_diff = new_score - old_score
            abs_change = score_diff.abs.round(1)
            verb = score_diff.negative? ? '-' : '+'

            {
              value: "*<#{ENV['APP_ROOT']}/user/#{user['id']}|#{display_name}>* *#{new_score}* (#{verb}#{abs_change} points)",
              short: false
            }
          end
        end

        def total_users
          db.query(%[
            SELECT count(user_id) as count
            FROM segment_users_joined
            WHERE segment_id = ? AND profile_id = ?;
          ].squish, segment_id, score.id).to_a.first['count']
        end

        def user_list
          @timezone = product.timezone

          db.query(%[
            SELECT
              users.id,
              tracking_id,
              e.last_value email,
              ROUND(score * 100, 1) AS score,
              ROUND(score_yesterday * 100, 1) AS score_yesterday
            FROM segment_users_joined
            INNER JOIN users ON users.id = segment_users_joined.user_id
            LEFT JOIN (
              SELECT
                user_id,
                1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                        * (SELECT -lambda FROM score_parameters
                           WHERE duration = ?
                           AND profile_id = ?))
                  AS score,
                1 - EXP(SUM(IF(days_since_epoch < #{today - 1}, score, 0))
                        * (SELECT -lambda FROM score_parameters
                           WHERE duration = ?
                           AND profile_id = ?))
                  AS score_yesterday
              FROM user_event_scores_by_day
              WHERE days_since_epoch >= #{today} - ? - 1
                AND days_since_epoch < #{today}
                AND profile_id = ?
              GROUP BY user_id
            ) user_scores USING (user_id)
            LEFT JOIN user_traits_with_values e
              ON e.user_id = users.id
              AND e.trait_name = 'email'
            WHERE segment_id = ? AND profile_id = ?
            ORDER BY score DESC
            LIMIT #{ LIMIT }
            OFFSET #{ offset }
          ].squish, score.lookback, score.lookback, score.id, score.lookback, score.id,
            score.lookback, score.id, segment_id, score.id).to_a
        end

        def prev_page?
          prev_offset >= 0
        end

        def next_page?
          next_offset <= total_users
        end

        def segment
          ::Segment.find(segment_id)
        end

        def segment_id
          if action_name === 'segments_list'
            action_value
          else
            action_value.split(':').first
          end
        end

        def offset
          meta = action_value.split(':')
          meta.length === 3 ? meta.third.to_i : 0
        end

        def prev_offset
          offset - LIMIT
        end

        def next_offset
          offset + LIMIT
        end
      end
    end
  end
end
