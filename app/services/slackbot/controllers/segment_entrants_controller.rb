module Slackbot
  module Controllers
    class SegmentEntrantsController < Slackbot::Controllers::Base
      DEFAULT_LIMIT = 100

      def index
        # Adds a check that the score belongs to the product since the score ID
        # here is provided over the wire
        if product && score && score.product_id == product.id
          ReportingDB::Connection.for_product(product) do |db|

            # find segments with at least one new entrant yesterday
            segments = score.segments.select do |segment|
              segment.history(db, :yesterday).any? { |row| row[:event] == :entry }
            end

            if segments.any?
              user_segments, account_segments = segments.partition(&:user_scoped?)

              render(
                text: 'Select a segment to see new entrants:',
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: GREY,
                    attachment_type: 'default',
                    callback_id: 'segment_entrants_show',
                    actions: [
                      {
                        name: 'segment_list',
                        text: 'Select a segment',
                        type: 'select',
                        option_groups: [
                          {
                            text: 'User segments',
                            options: user_segments.map do |segment|
                              { text: segment.name, value: segment.id }
                            end
                          },
                          {
                            text: 'Account segments',
                            options: account_segments.map do |segment|
                              { text: segment.name, value: segment.id }
                            end
                          }
                        ]
                      }
                    ]
                  }
                ]
              )
            else
              render(text: 'No new entrants.')
            end
          end
        else
          render_error
        end
      end

      def summary
        # check that the user has access to the requested score
        if !product || !score || score.product_id != product.id
          return render_error
        end

        ReportingDB::Connection.for_product(product) do |db|

          segments = score.segments

          entry_counts = segments.each_with_object({}) do |segment, memo|
            history = segment.history(db, :yesterday)
            entry_count = history.count { |row| row[:event] == :entry }
            memo[segment.id] = entry_count
          end

          segments_with_new_entrants = segments.select  { |s| entry_counts[s.id] > 0 }

          user_segments, account_segments = segments_with_new_entrants.partition(&:user_scoped?)

          user_segment_entrants = user_segments.map { |s| entry_counts[s.id] }.sum
          account_segment_entrants = account_segments.map { |s| entry_counts[s.id] }.sum

          user_segment_list = user_segments.map do |segment|
            count = entry_counts[segment.id]
            "_#{segment.name}_: #{count} new #{'user'.pluralize(count)}"
          end

          account_segment_list = account_segments.map do |segment|
            count = entry_counts[segment.id]
            "_#{segment.name}_: #{count} new #{'account'.pluralize(count)}"
          end

          attachments = []

          if user_segment_list.present? || account_segment_list.present?
            if user_segment_list.present?
              attachments << {
                fallback: 'Upgrade your Slack client to use messages like these.',
                color: '#E3E4E6',
                text: (['*User segments*'] + user_segment_list).join("\n"),
                mrkdwn: true,
                mrkdwn_in: ['text'],
              }
            end

            if account_segment_list.present?
              attachments << {
                fallback: 'Upgrade your Slack client to use messages like these.',
                color: '#E3E4E6',
                text: (['*Account segments*'] + account_segment_list).join("\n"),
                mrkdwn: true,
                mrkdwn_in: ['text'],
              }
            end

            attachments << {
              fallback: 'Upgrade your Slack client to use messages like these.',
              color: '#E3E4E6',
              callback_id: 'segment_entrants_index',
              attachment_type: 'default',
              text: 'Want to know more about these segments? type `/sherlock segments new` or click the button below:',
              mrkdwn: true,
              mrkdwn_in: ['text'],
              actions: [
                {
                  name: 'list',
                  text: 'List by segment',
                  type: 'button',
                  value: "#{score.id}"
                }
              ]
            }
          end

          render(
            text: [
              'Good morning, friend!',
              'We have some updates on your Sherlock segments.',
              "#{user_segment_entrants} NEW #{'user'.pluralize(user_segment_entrants)}",
              'and',
              "#{account_segment_entrants} NEW #{'account'.pluralize(account_segment_entrants)}",
              'entered a segment yesterday.'
            ].join(' '),
            attachments: attachments
          )
        end
      end

      def show
        # Adds a check that the segment belongs to the product since the
        # segment ID here is provided over the wire
        if product && score && segment && segment.score.product_id == product.id
          # FIXME: this query has yet to be ported
          history = ReportingDB::Connection.for_product(product) do |db|
            segment.history(db, :yesterday)
          end

          entry_history = history.select { |row| row[:event] == :entry }
          new_entrants = entry_history.map { |row| row[:id] }

          if new_entrants.any?
            subjects = product.query do |query|
                         if segment.user_scoped?
                           query.users(
                             profile_users_only: true,
                             user_id: new_entrants,
                             respect_blacklist: false,
                             include: {
                               id: true,
                               tracking_id: true,
                               score: true,
                               score_yesterday: true,
                               score_last_period: true,
                               score_change: true,
                               first_seen: true,
                               last_seen: true,
                               name: true,
                               email: true,
                               display_name: true
                             },
                             **show_params
                           ).all
                         else
                           query.groups(
                             profile_groups_only: true,
                             group_id: new_entrants,
                             respect_group_blacklist: false,
                             include: {
                               id: true,
                               tracking_id: true,
                               name: true,
                               total_score: true,
                               total_users: true,
                               active_users: true,
                               active_user_percentage: true,
                               segments: true,
                               score: true,
                               score_yesterday: true,
                               score_last_period: true,
                               score_change: true
                             },
                             **show_params
                           ).all
                         end
                       end

            headers = column_headers([
              segment.scope.titleize,
              'Score',
              'Change'
            ])

            line_items = subjects.map { |subject| line_item_for(subject.symbolize_keys) }

            render(
              text: "#{subjects.count} new #{segment.scope.pluralize(subjects.count)} entered the ‘#{segment.name}’ segment yesterday",
              attachments: [
                {
                  fallback: 'Upgrade your Slack client to use messages like these.',
                  color: GREY,
                  mrkdwn: true,
                  mrkdwn_in: ['text'],
                  text: ([headers] + line_items).join("\n")
                },
                {
                  fallback: 'Upgrade your Slack client to use messages like these.',
                  color: '#E3E4E6',
                  callback_id: 'segment_entrants_index',
                  attachment_type: 'default',
                  text: 'Want to see new users and accounts in other segments?',
                  mrkdwn: true,
                  mrkdwn_in: ['text'],
                  actions: [
                    {
                      name: 'list',
                      text: 'List by segment',
                      type: 'button',
                      value: score.id.to_s
                    }
                  ]
                }
              ]
            )
          else
            render no_results
          end
        else
          render_error
        end
      end

      private

      def show_params
        { profile_id: score.id, limit: DEFAULT_LIMIT, order_by: 'score', desc: true }
      end

      def score
        @score ||= begin
          if message.webhook?
            Score.find_by(id: message.action) || super
          else
            super
          end
        end
      end

      def segment
        @segment ||= Segment.find_by(id: message.selected_option)
      end

      def line_item_for(subject)
        value = if segment.user_scoped?
                  link_tag(
                    url: user_link(score.id, subject[:id]),
                    text: subject[:email] || subject[:tracking_id]
                  )
                else
                  link_tag(
                    url: account_link(score.id, subject[:id]),
                    text: subject[:name] || subject[:tracking_id]
                  )
                end

        list_item(
          value: value,
          score: subject[:score],
          score_change: subject[:score_change]
        )
      end
    end
  end
end
