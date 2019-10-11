# frozen_string_literal: true

# The delivery manager is responsible for finding users/groups that
# have triggered an alert, enriching those users/groups with
# calculations from the app, formatting the message(s) to send, and then
# sending them to the configured destination.
#
module Alerts
  class DeliveryManager
    def initialize(alert, connection, frequency, formatter, sender)
      @alert = alert
      @score = alert.score
      @product = alert.product

      @connection = connection
      @frequency = frequency
      @formatter = formatter
      @sender = sender
    end

    def deliver
      return 0 unless @frequency.deliver?

      subjects = Alerts::Query.new(
        alert: @alert,
        connection: @connection,
        ids: @frequency.subjects
      ).run

      messages = @formatter.format_messages(subjects)

      retries = 0
      messages.each do |message|
        loop do
          @sender.send_message(message)
          break
        rescue RuntimeError => e
          raise if retries >= 10

          Rails.logger.debug("retrying failed Slack send after error: #{e}")
          sleep 3
          retries += 1
        end
        track

        # TODO: avoid sending more than N messages at a time.. send a sentinel message on the Nth and break?
      end

      # return the # of messages that were delivered
      messages.length
    end

    private

    attr_accessor :alert

    def track
      InternalSegmentTracker.track_event_requests(
        'Alert Triggered - Slack',
        alert.product&.account&.users&.pluck('email').to_a
      )
    end
  end
end
