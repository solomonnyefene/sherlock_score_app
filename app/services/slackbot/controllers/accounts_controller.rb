module Slackbot
  module Controllers
    class AccountsController < Slackbot::Controllers::Base
      LIST_LIMIT = 20

      EVENT_LOOKBACK = 7

      def top
        if product && score
          results = product.query do |query|
            query.groups(
              profile_only: true,
              profile_id: score.id,
              include: {
                id: true,
                name: true,
                score: true,
                score_yesterday: true,
                score_last_period: true,
                score_change: true
              },
              order_by: "score",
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
              profile_only: true,
              profile_id: score.id,
              respect_blacklist: false,
              matches: user_query,
              adoption_lookback: score.lookback,
              include: {
                id: true,
                name: true,
                score: true,
                score_yesterday: true,
                score_last_period: true,
                score_change: true,
                adoption_rate_recent: true,
                adoption_rate_overall: true,
                activation_rate: true,
                first_seen: true,
                last_seen: true,
                segments: true
              },
              order_by: "score",
              desc: true,
              limit: LIST_LIMIT
            ).all

            if results.empty?
              render no_results
            elsif results.length == 1
              info = results[0].symbolize_keys

              user_list = query.users(
                profile_only: true,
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
                order_by: "score",
                desc: true,
                limit: 10
              ).all

              activity = query.events(
                profile_id: score.id,
                lookback: EVENT_LOOKBACK,
                group_id: info[:id],
                include: {
                  id: true,
                  name: true,
                  count: true
                },
                order_by: "count",
                desc: true,
                limit: LIST_LIMIT
              ).all

              render single_account(info, activity, user_list)
            else
              render multiple_accounts(results)
            end
          end
        else
          render_error
        end
      end

      private

        def message
          @message ||= Slackbot::IncomingMessage::Base.from_message(request)
        end

        def user_query
          @user_query ||= message.args[1..-1].join(" ")
        end

        def single_account(info, activity, user_list)
          info[:segments] = score.segments.where(id: info[:segments].to_s.split(",")).pluck(:name).join(", ")
          info[:lookback] = score.lookback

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
                fallback: "Upgrade your Slack client to use messages like these.",
                color: GREY,
                text: [column_header, *list_items, help_info].join("\n"),
                mrkdwn: true,
                mrkdwn_in: ["text"],
              }.compact
            ]
          }
        end
    end
  end
end
