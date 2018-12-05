module Slackbot
  class Router
    def self.match(request)
      if request[:callback_id] == 'help_topic'
        { controller: 'Slackbot::Controllers::HelpController', action: 'topic' }
      else
        { controller: 'Slackbot::Controllers::HelpController', action: 'topics' }
      end
    end
  end
end
