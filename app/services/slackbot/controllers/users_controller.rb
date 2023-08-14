module Slackbot
  module Controllers
    class UsersController < Slackbot::Controllers::Base
      LIST_LIMIT = 20

      def top
        if product && score
          results = product.query do |query|
            query.users(
              profile_only: true,
              profile_id: score.id,
              active: true,
              include: {
                id: true,
                tracking_id: true,
                score: true,
                score_yesterday: true,
                score_last_period: true,
                score_change: true,
                name: true,
                email: true,
                display_name: true
              },
              order_by: "score",
              desc: true,
              limit: LIST_LIMIT
            ).all
          end

          if results.empty?
            render no_results
          else
            render multiple_users(results)
          end
        else
          render_error
        end
      end

      def show
        if product && score
          product.query do |query|
            results = query.users(
              profile_only: true,
              profile_id: score.id,
              matches: user_query,
              respect_blacklist: false,
              adoption_lookback: score.lookback,
              include: {
                id: true,
                tracking_id: true,
                display_name: true,
                group_name: true,
                group_id: true,
                score: true,
                score_yesterday: true,
                score_last_period: true,
                score_change: true,
                email: true,
                segments: true,
                first_seen: true,
                last_seen: true,
                adoption_rate_recent: true,
                adoption_rate_overall: true,
                activation_rate: true
              },
              order_by: "score",
              desc: true,
              limit: LIST_LIMIT
            ).all

            if results.empty?
              render no_results
            elsif results.length == 1
              user = results[0].symbolize_keys

              activity = query.events(
                profile_id: score.id,
                user_id: user[:id],
                lookback: score.lookback,
                include: { name: true, count: true },
                order_by: "count"
              ).each_with_object({}) do |record, memo|
                event_name = record["name"]
                memo[event_name] = record["count"]
              end

              render single_user(user, activity)
            else
              render multiple_users(results)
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

        def single_user(info, activity)
          info[:segments] = score.segments.where(id: info[:segments].to_s.split(",")).pluck(:name).join(", ")
          info[:lookback] = score.lookback

          user_card(info, activity)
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
