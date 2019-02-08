module Slackbot
  module Controllers
    class AccountsController < Slackbot::Controllers::Base
      LIST_LIMIT = 20

      def top
        if product && score
          results = product.query do |query|
            query.groups(
              profile_groups_only: true,
              profile_id: score.id,
              include: {
                id: true,
                name: true,
                score: true,
                score_yesterday: true,
                score_last_period: true,
                score_change: true
              },
              order_by: 'score',
              desc: true,
              limit: LIST_LIMIT
            ).all
          end

          if results.empty?
            render no_results
          else
            render multiple_accounts(results)
          end
        else
          render_error
        end
      end

      def show
        if product && score
          product.query do |query|
            results = query.groups(
              profile_groups_only: true,
              profile_id: score.id,
              respect_blacklist: false,
              matches: user_query,
              include: {
                id: true,
                name: true,
                score: true,
                score_yesterday: true,
                score_last_period: true,
                score_change: true
              },
              order_by: 'score',
              desc: true,
              limit: LIST_LIMIT
            ).all

            if results.empty?
              render no_results
            elsif results.length == 1
              info = results[0].symbolize_keys

              user_list = query.users(
                profile_users_only: true,
                profile_id: score.id,
                group_id: info[:id],
                respect_group_blacklist: false,
                include: {
                  id: true,
                  tracking_id: true,
                  score: true,
                  score_change: true,
                  email: true
                },
                order_by: 'score',
                desc: true,
                limit: 10
              ).all

              render single_account(info, user_list)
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
          trait_scope: product.display_trait_scope,
          display_trait: product.display_trait,
          limit: LIST_LIMIT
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

      def user_query
        @user_query ||= message.args[1..-1].join(' ')
      end

      def single_account(info, user_list)
        # FIXME: this query hasn't been ported yet
        activity = ReportingDB::Connection.for_product(product) do |db|
          db.events_by_type(:all, {
            group_id: info[:id],
            profile_id: score.id,
            lookback: 7,
            limit: 10,
            by: 'total_events',
            order: 'DESC'
          })
        end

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
