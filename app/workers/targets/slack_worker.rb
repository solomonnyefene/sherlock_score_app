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
  class SlackWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :alert, lock: :until_executed

    # Slack has rate limiting on their `chat.postMessage` endpoints.
    # It is a soft limit that allows for bursts over short periods but
    # persistent abuse of the limit could lead to our app being disabled.
    #
    # See https://api.slack.com/docs/rate-limits#web for more details.
    sidekiq_throttle threshold: { limit: 1, period: 1.second }

    # Public: Trigger an alert on Slack.
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the message to be sent via the Slack API.
    #            It should be in the following format:
    #
    #            :attachments - A Hash of the options that handle the display
    #                           of the message on Slack.
    #            :text        - A String of the text to display in the Slack
    #                           message.
    #
    # Returns nil
    def perform(alert_id, message, refreshed_at, subject_id)
      self.alert = Alert.find(alert_id)
      self.message = message
      self.subject_id = subject_id
      send_message
    end

    def self.execution_status
      return TargetExecution.SCHEDULED
    end

    private

      attr_accessor :alert, :message, :subject_id
      delegate :target, to: :alert

      def api
        @api ||= Providers::Slack.new(api_credentials)
      end

      def api_credentials
        target.connection_authorization&.credentials
      end

      def channel
        target.detail["channel_id"] || alert.slack_channel_id
      end

      def send_message
        result = api.send_message(payload)
        if result&.body&.ok
          track
          EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: subject_id, scope: alert.scope, triggered_at: Time.now, connection: :slack, status: :succeeded)
        else
          Rails.logger.error("Slack error: #{result&.body&.error}")
          Rails.logger.error("Message was: #{message}")
          Rails.logger.error("Payload sent was: #{payload}")
          EntityInsights::InsightLogger.log(alert_id: alert.id, subject_id: subject_id, scope: alert.scope, triggered_at: Time.now, connection: :slack, status: :failed)
          if result&.body&.error == "not_in_channel"
            join_channel
          end
        end
      end

      def join_channel
        Rails.logger.info("Joining Channel")
        result = api.join_channel(channel)
        Rails.logger.info("THIS IS JOIN INFO #{result.inspect}")
        if result&.body&.ok
          send_message
        end
      end

      def payload
        @payload ||= {
          attachments: message[:attachments]&.to_json,
          channel: channel,
          text: message[:text]
        }.compact
      end

      def track
        InternalSegmentTracker.alert_triggered(
          user_ids: alert.product&.account&.users&.pluck("email").to_a
        )
      end
  end
end
