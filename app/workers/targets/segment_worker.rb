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
        def perform(alert_id, message, refreshed_at, subject_id)
          self.alert = Alert.find(alert_id)
          self.user = message
          self.subject_id = subject_id
          send_api_call
        end

        def self.execution_status
          return TargetExecution.SCHEDULED
        end
    
        private
    
        attr_accessor :alert, :user, :subject_id
        delegate :target, to: :alert
        delegate :scope, to: :alert
    
        def api
          @api ||= Providers::Segment.new(write_key)
        end

        def action
            target.detail.dig("key")
        end

        def detail
            target.detail
        end

        def send_api_call
          response = api.send_data(user)
          if response&.status == 200
            EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: user[:subject_id], scope: alert.scope, triggered_at: Time.now, connection: :segment, status: :succeeded)
          else
            EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: user[:subject_id], scope: alert.scope, triggered_at: Time.now, connection: :segment, status: :failed)
          end
        end

        def api_credentials
          target.connection_authorization&.credentials
        end

        def write_key
          target.connection_authorization&.metadata ? target.connection_authorization&.metadata['write_key'] : '' 
        end
    
    end
    
end