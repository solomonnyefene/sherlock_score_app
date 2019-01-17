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

      def show
        # Adds a check that the segment belongs to the product since the
        # segment ID here is provided over the wire
        if product && score && segment && segment.score.product_id == product.id
          ReportingDB::Connection.for_product(product) do |db|

            history = segment.history(db, :yesterday)
            entry_history = history.select { |row| row[:event] == :entry }
            new_entrants = entry_history.map { |row| row[:id] }

            if new_entrants.any?
              subjects = if segment.user_scoped?
                           db.users(user_id: new_entrants, **show_params)
                         else
                           db.groups(
                             group_id: new_entrants,
                             display_trait: product.display_trait,
                             trait_scope: product.display_trait_scope,
                             **show_params
                           )
                         end

              headers = column_headers([
                segment.scope.titleize,
                'Score',
                'Change'
              ])

              line_items = subjects.map { |subject| line_item_for(subject.symbolize_keys) }

              render(
                text: "There #{subjects.count === 1 ? 'was' : 'were'} #{subjects.count} new #{segment.scope.pluralize(subjects.count)} in #{segment.name} yesterday",
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: GREY,
                    mrkdwn: true,
                    mrkdwn_in: ['text'],
                    text: ([headers] + line_items).join("\n")
                  }
                ]
              )
            else
              render no_results
            end
          end
        else
          render_error
        end
      end

      private

      def show_params
        { profile_id: score.id, limit: DEFAULT_LIMIT }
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
