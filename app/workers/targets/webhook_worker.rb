module Targets
  # Public: Manage the process of sending a message to a webhook.
  #
  #         We don't provide a signed payload yet but that would be a
  #         good improvement we could make in the future.
  class WebhookWorker
    include Sidekiq::Worker

    sidekiq_options queue: :alert, lock: :until_executed

    # Public: Send the message to a webhook
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the data to be sent to the webhook.
    #
    # Returns nil
    def perform(alert_id, message, refreshed_at)

      curr_alert = Alert.find_by_id(alert_id)
      return if curr_alert.blank?
      self.alert = curr_alert

      self.target = alert.target
      self.message = message
      self.refreshed_at = refreshed_at
      send_message
    end

    def self.execution_status
      return TargetExecution.SCHEDULED
    end

    private

    attr_accessor :alert, :message, :target, :refreshed_at

    def send_message
      result = Faraday.post(
        url,
        { data: message, name: alert.name, occurred_at: Time.zone.now }
      )
      return if result.status == 200 || result.status == 201
      raise WebhookError.new(message: result.body)
    end

    def url
      target.detail['url']
    end
  end

  class WebhookError < StandardError; end
end
