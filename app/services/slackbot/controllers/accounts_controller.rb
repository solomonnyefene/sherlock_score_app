module Slackbot
  module Controllers
    class AccountsController < Slackbot::Controllers::Base
      LIST_LIMIT = 20

      def top
        if product && score
          with_reporting_db do |db|
            results = db.top_accounts(score.id, shared_query_params)

            if results.empty?
              render no_results
            else
              render multiple_accounts(results)
            end
          end
        else
          render_error
        end
      end

      def show
        if product && score
          with_reporting_db do |db|
            results = db.search_globally_for_account(query_params)

            if results.empty?
              render no_results
            elsif results.length == 1
              render single_account(results[0].symbolize_keys)
            else
              render multiple_accounts(results)
            end
          end
        else
          render_error
        end
      end

      private

      def shared_query_params
        @shared_query_params ||= {
          lookback: score.lookback,
          trait_scope: product.display_trait_scope,
          display_trait: product.display_trait,
          limit: LIST_LIMIT,
          offset: 0
        }
      end

      def query_params
        @query_params ||= shared_query_params.merge(
          user_query: query,
          profile_id: score.id,
        )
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

      def single_account(info)
        user_list = @db.user_event_breakdown_for_group(info[:id], score.id, {
          lookback: score.lookback,
          limit: 10
        })
        activity = @db.events_by_type(:all, {
          group_id: info[:id],
          profile_id: score.id,
          score_lookback: score.lookback,
          event_lookback: 7,
          limit: 10,
          by: 'total_events',
          order: 'DESC'
        })

        account_card(info, activity, user_list)
      end

      def multiple_accounts(accounts)
        column_header = column_headers(%w[Account Score Change])
        help_info = "#{italics('To see more about an individual account, simply use `/sherlock account account-name`.')}"
        list_items = accounts.map do |account_info|
          info = account_info.deep_symbolize_keys

          list_item(
            value: link_tag(url: account_link(score.id, info[:id]), text: info[:name]),
            score: info[:score],
            score_change: info[:score_change]
          )
        end

        {
          text: "Alas! Our search has proven fruitful. I have discovered #{accounts.count} results:",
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
