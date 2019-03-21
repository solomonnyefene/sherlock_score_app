module Alerts
  class DeliveryManager
    def initialize(alert, connection, frequency, formatter, sender)
      @alert = alert
      @connection = connection
      @frequency = frequency
      @formatter = formatter
      @sender = sender
    end

    def deliver
      return unless @frequency.deliver?

      subjects = enrich_alert_subjects(@frequency.subjects)

      messages = @formatter.format_messages(subjects)

      @sender.send_messages(messages)

      # return the # of messages that were delivered
      messages.length
    end

    private

    def enrich_alert_subjects(subjects)
      return [] if subjects.empty?

      if @alert.scope == 'user'
        enriched_users(subjects)
      else
        enriched_groups(subjects)
      end
    end

    def enriched_users(ids)
      query.users(
        user_id: ids,
        include: {
          id: true,
          tracking_id: true,
          display_name: true
        },
      ).map(&:symbolize_keys)
    end

    def enriched_groups(ids)
      query.groups(
        group_id: ids,
        include: {
          id: true,
          tracking_id: true,
          name: true
        },
      ).map(&:symbolize_keys)
    end

    def query
      ::Query::Factory.new(@connection, timezone: @alert.product.timezone)
    end
  end
end
