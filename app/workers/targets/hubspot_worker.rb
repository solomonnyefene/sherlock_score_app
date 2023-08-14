# frozen_string_literal: true

module Targets
  # Public: Manage the process of sending a message to Slack.
  #
  #         This worker is responsible for connecting the different objects
  #         required to send a message.
  #
  #         Firstly, the API has to be initialized with the credentials
  #         associated with the `Alert` that triggered the message.
  #
  #         Next we need to take the message to be sent and pass it to
  #         the Slack API object to send.
  class HubspotWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :alert #, lock: :until_executed

    sidekiq_throttle({
      threshold: {
        limit: ->(alert_id, _message) do
          @product_id ||= Alert.find(alert_id)&.product_id
          Providers::Hubspot::JobThreshold.new(@product_id).current_limit
        end,
        period:     10.seconds,
        key_suffix: ->(alert_id, _message) do
          @product_id = Alert.find(alert_id)&.product_id
        end
      }
    })

    # Public: Create a task in Hubspot.
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the task to be sent via the Hubspot API.
    #            It should be in the following format:
    #
    #            :description - A String for the body text of the task.
    #            :title       - A String for the title of the task.
    #
    # Returns nil
    def perform(alert_id, message, refreshed_at, subject_id)
      self.alert = Alert.find(alert_id)
      self.target = Target.where(alert_id: alert_id).first
      self.message = message
      self.subject_id = subject_id

      case target.detail["key"]
      when "timeline_event"
        logger.info("HubspotWorker: timeline_event matched. alert #{alert_id}")
        create_timeline_event
      else
        create_task
      end
    end

    def self.execution_status
      return TargetExecution.SCHEDULED
    end

    private

      attr_accessor :target, :message, :subject_id, :alert

      def api
        @api ||= Providers::Hubspot::Connection.new(api_credentials)
      end

      def api_credentials
        target.connection_authorization.credentials.symbolize_keys
      end

      def create_task
        result = api.create_engagement_note(**message.symbolize_keys)
        if result["status"] == "error"
          EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: message[:subject_id], scope: alert.scope, triggered_at: Time.now, connection: :hubspot, status: :failed)
        else
          EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: message[:subject_id], scope: alert.scope, triggered_at: Time.now, connection: :hubspot, status: :succeeded)
          return
        end
        # error = Raven::Event.from_message(result['message'])
        # Raven.send_event(error)
      end

      def create_timeline_event
        logger.info("create_timeline_event executed")
        res = api.create_or_update_timeline_event(**message.symbolize_keys)
        logger.info(res.status)
        logger.info(res.body)
        logger.info("create_timeline_event executed end")
        if res.status == "error"
          EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: subject_id, scope: alert.scope, triggered_at: Time.now, connection: :hubspot, status: :failed)
        else
          EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: subject_id, scope: alert.scope, triggered_at: Time.now, connection: :hubspot, status: :succeeded)
          return
        end
        # return unless result['status'] == 'error'
        # error = Raven::Event.from_message(result['message'])
        # Raven.send_event(error)
      end

      def track
        InternalSegmentTracker.task_created(
          user_ids: alert.product&.account&.users&.pluck("email").to_a
        )
      end
  end
end
