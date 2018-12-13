module Slackbot
  module Controllers
    class UsersController < Slackbot::Controllers::Base
      LIST_LIMIT = 20

      def top
        if product && score
          with_reporting_db do |db|
            results = db.top_active_users(score.id, query_params)

            if results.empty?
              render no_results
            else
              render multiple_users(results)
            end
          end
        else
          render_error
        end
      end

      def show
        if product && score
          with_reporting_db do |db|
            results = db.search_globally_for(query, score.id, query_params)

            if results.empty?
              render no_results
            elsif results.length == 1
              render single_user(results[0].symbolize_keys)
            else
              render multiple_users(results)
            end
          end
        else
          render_error
        end
      end

      private

      def query_params
        { lookback: score.lookback, limit: LIST_LIMIT, offset: 0 }
      end

      def message
        @message ||= Slackbot::IncomingMessage::Base.from_message(request)
      end

      def query
        @query ||= message.args[1..-1].join(' ')
      end

      def with_reporting_db(&_block)
        @db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

        yield @db

        @db.close
      ensure
        @db&.close
      end

      def single_user(info)
        activity = @db.event_breakdown_for_user(score.id, info[:id], {
          lookback: score.lookback
        }).each_with_object({}) do |record, memo|
          event_name = record['name']

          memo[event_name] = record['counts']
        end

        segments = score.segments.where(id: @db.segments_by_user(info[:id], score.id)).for_lookback(score.lookback)

        trait_info = {
          last_seen: @db.user_last_seen(info[:id], score.id),
          tenure: @db.user_first_seen(info[:id]),
          segments: segments.pluck(:name).join(', ')
        }

        user_card(info, activity, trait_info)
      end

      def multiple_users(users)
        column_header = column_headers(%w[User Score Change])
        help_info = "#{italics('To see more about an individual user, simply use `/sherlock user email`.')}"
        list_items = users.map do |user_info|
          info = user_info.deep_symbolize_keys

          list_item(
            value: link_tag(
              url: user_link(score.id, info[:id]),
              text: info[:email] || info[:tracking_id]
            ),
            score: info[:score],
            score_change: info[:score_change]
          )
        end

        {
          text: "Alas! Our search has proven fruitful. I have discovered #{users.count} results:",
          attachments: [
            {
              fallback: 'Upgrade your Slack client to use messages like these.',
              color: GREY,
              text: [column_header, *list_items, help_info].join("\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }.compact
          ]
        }
      end
    end
  end
end
