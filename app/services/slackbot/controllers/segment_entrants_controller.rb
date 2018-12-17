module Slackbot
  module Controllers
    class SegmentEntrantsController < Slackbot::Controllers::Base
      def index
        # Adds a check that the score belongs to the product since the score ID
        # here is provided over the wire
        if product && score && score.product_id == product.id
          ReportingDB::Connection.for_product(product) do |db|
            segments = score.segments.select do |segment|
              db.joined_subjects(
                segment_id: segment.id,
                profile_id: score.id,
                lookback: score.lookback
              ).any?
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
              render(text: 'No new entrants today.')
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
            subjects = db.joined_subjects(show_params)

            if subjects.any?
              render(
                text: "There #{subjects.count === 1 ? 'is' : 'are'} #{subjects.count} new #{segment.scope.pluralize(subjects.count)} in #{segment.name} today",
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: GREY,
                    mrkdwn: true,
                    mrkdwn_in: ['text'],
                    text: subjects.reduce(column_headers(%w[User Score Change]) + "\n") do |memo, subject|
                      memo += line_item_for(subject.deep_symbolize_keys)
                    end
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
        { segment_id: segment.id, profile_id: score.id, lookback: score.lookback }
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
                    text: subject[:name]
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
