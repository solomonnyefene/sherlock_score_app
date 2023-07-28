module Targets
    class IntercomWorker
        include Sidekiq::Worker
        include Sidekiq::Throttled::Worker
    
        sidekiq_options queue: :alert, lock: :until_executed
    
    
        sidekiq_throttle threshold: { limit: 1, period: 1.second }
    
        # Public: Add a Tag to a user on Intercom.
        #
        # alert_id - A String of the ID of the Alert that triggered the message.
        # user - This is the User to be tagged on intercom
        #
        # Returns nil
        def perform(alert_id, user, refreshed_at, subject_id)
          self.alert = Alert.find(alert_id)
          self.user = user
          self.subject_id = subject_id
          tag_entity
        end
    
        private
    
        attr_accessor :alert, :user, :subject_id
        delegate :target, to: :alert
    
        def api
          @api ||= Providers::Intercom.new(api_credentials['access_token'])
        end
    
        def api_credentials
          target.connection_authorization&.credentials
        end
    
        def tag_ids 
          target.detail.dig("intercom_tag_ids")
        end
    
        def tag_entity
          Logging::ApiLogger.log(channel: 'IntercomWorker', direction: 'up', payload: "#{user.inspect} - #{tag_ids}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response:"")
          result = api.tag_entity(user, tag_ids, alert.scope)
          Logging::ApiLogger.log(channel: 'IntercomWorker', direction: 'up', payload: "#{result.inspect} - #{tag_ids}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response:result.to_s)
          puts "THIS IS RESULT "
          puts result.inspect 
          if result == true
            EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: subject_id, scope: alert.scope, triggered_at: Time.now, connection: :intercom, status: :succeeded)
            return true
          else 
            EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: subject_id, scope: alert.scope, triggered_at: Time.now, connection: :intercom, status: :failed)
            Logging::ApiLogger.log(channel: 'IntercomWorker', direction: 'up', payload: "#{result} - #{tag_ids}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response:result.to_s)
          end
        end
    end
    
end