module Slackbot
  module Controllers
    class ScheduledController < Slackbot::Controllers::Base
      def daily
        if product && score
          Providers::Slack::Flows::Daily.new(params).handle_response
        else
          render_error
        end
      end
    end
  end
end
