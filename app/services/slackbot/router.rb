module Slackbot
  class Router
    def self.match(request)
      message = Slackbot::IncomingMessage::Base.from_message(request)

      if message.invalid?
        default
      elsif message.command?
        match_commands(message)
      elsif message.webhook?
        match_webhooks(message)
      else
        default
      end
    end

    # private

    def self.default
      { controller: 'Slackbot::Controllers::HelpController', action: 'topics' }
    end

    def self.match_commands(command)
      # /sherlock user
      if command.args == %w[user]
        { controller: 'Slackbot::Controllers::HelpController', action: 'users_topic' }

      # /sherlock user alice@example.com
      elsif command.args.first == 'user'
        { controller: 'Slackbot::Controllers::UsersController', action: 'show' }

      # /sherlock account
      elsif command.args == %w[account]
        { controller: 'Slackbot::Controllers::HelpController', action: 'accounts_topic' }

      # /sherlock account watson media ltd.
      elsif command.args.first == 'account'
        { controller: 'Slackbot::Controllers::AccountsController', action: 'show' }

      # /sherlock segment
      elsif command.args == %w[segment]
        { controller: 'Slackbot::Controllers::HelpController', action: 'segments_topic' }

      # /sherlock top users
      elsif command.args == %w[top users]
        { controller: 'Slackbot::Controllers::UsersController', action: 'top' }

      # /sherlock top accounts
      elsif command.args == %w[top accounts]
        { controller: 'Slackbot::Controllers::AccountsController', action: 'top' }

      # /sherlock segments new
      elsif command.args == %w[segments new]
        { controller: 'Slackbot::Controllers::SegmentEntrantsController', action: 'index' }

      # /sherlock segments summary
      elsif command.args == %w[segments summary]
        { controller: 'Slackbot::Controllers::SegmentEntrantsController', action: 'summary' }

      else
        default
      end
    end

    def self.match_webhooks(message)
      if message.callback_id == 'help_topic'
        { controller: 'Slackbot::Controllers::HelpController', action: 'topic' }
      elsif message.callback_id == 'segment_entrants_index'
        { controller: 'Slackbot::Controllers::SegmentEntrantsController', action: 'index' }
      elsif message.callback_id == 'segment_entrants_show'
        { controller: 'Slackbot::Controllers::SegmentEntrantsController', action: 'show' }
      else
        default
      end
    end
  end
end
