module Slackbot
  module Controllers
    class HelpController < Slackbot::Controllers::Base
      def topics
        render(
          text: 'Hello! What would you like to look up?',
          attachments: [
            button_list(
              id: 'help_topic',
              name: 'topic',
              options: [
                { text: 'Users', value: 'users' },
                { text: 'Accounts', value: 'accounts' },
                { text: 'Segments', value: 'segments' },
              ]
            )
          ]
        )
      end

      def topic
        case selected_topic
        when :users
          users_topic
        when :accounts
          accounts_topic
        when :segments
          segments_topic
        else
          topics
        end
      end

      def users_topic
        render(
          text: 'See your top users by running `/sherlock top users`, or search for an individual user using part of their name or email by running `/sherlock user irene`.'
        )
      end

      def accounts_topic
        render(
          text: 'See your top accounts by running `/sherlock top accounts`, or search for an individual account using part of their account name by running `/sherlock account watson media ltd`.',
        )
      end

      def segments_topic
        render(
          text: 'See new segment entrants by running `/sherlock segments new`.',
        )
      end

      private

      def actions
        @actions ||= params[:actions].to_a
      end

      def selected_topic
        @selected_topic ||= actions.first.try(:[], :value)&.to_sym
      end
    end
  end
end
