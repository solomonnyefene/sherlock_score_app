module Targets
    class SegmentWorker
        include Sidekiq::Worker
        include Sidekiq::Throttled::Worker
    
        sidekiq_options queue: :alert, lock: :until_executed
    
    
        sidekiq_throttle threshold: { limit: 1, period: 1.second }
    
        # Public: Add a Tag to a user on Segment.
        #
        # alert_id - A String of the ID of the Alert that triggered the message.
        # user - This is the User to be tagged on intercom
        #
        # Returns nil
        def perform(alert_id, user, refreshed_at)
          self.alert = Alert.find(alert_id)
          self.user = user
          send_api_call
        end
    
        private
    
        attr_accessor :alert, :user
        delegate :target, to: :alert
    
        def api
          @api ||= Providers::Segment.new(api_credentials['access_token'])
        end

        def send_api_call
          api.
        end
    
        def api_credentials
          target.connection_authorization&.credentials
        end
    
    
       
    end
    
end