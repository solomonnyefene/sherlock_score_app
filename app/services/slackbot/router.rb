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
      if command.args.join('') == 'user'
        { controller: 'Slackbot::Controllers::HelpController', action: 'users_topic' }
      # /sherlock account
      elsif command.args.join('') == 'account'
        { controller: 'Slackbot::Controllers::HelpController', action: 'accounts_topic' }
      # /sherlock segment
      elsif command.args.join('') == 'segment'
        { controller: 'Slackbot::Controllers::HelpController', action: 'segments_topic' }
      else
        default
      end
    end

    def self.match_webhooks(message)
      if message.callback_id == 'help_topic'
        { controller: 'Slackbot::Controllers::HelpController', action: 'topic' }
      else
        default
      end
    end
  end
end
