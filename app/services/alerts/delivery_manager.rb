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

      subjects = enrich_alert_subjects(@frequency.subjects)

      messages = @formatter.format_messages(subjects)

      retries = 0
      messages.each do |message|
        loop do
          begin
            @sender.send_message(message)
            break
          rescue RuntimeError => err
            raise if retries >= 10
            Rails.logger.debug("retrying failed Slack send after error: #{err}")
            sleep 3
            retries += 1
          end
        end

        # TODO: avoid sending more than N messages at a time.. send a sentinel message on the Nth and break?
      end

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
        profile_id: @score.id,
        user_id: ids,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          email: true,
          group_name: true,
          group_id: true,
          score: true,
          score_change: true,
          activation_rate: true
        },
      ).map(&:symbolize_keys)
    end

    def enriched_groups(ids)
      query.groups(
        profile_id: @score.id,
        group_id: ids,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          score: true,
          score_change: true,
          total_users: true,
          active_users: true,
          activation_rate: true
        },
      ).map(&:symbolize_keys)
    end

    def query
      ::Query::Factory.new(
        @connection,
        name_trait: @product.display_trait,
        name_trait_scope: @product.display_trait_scope,
        timezone: @product.timezone,
        activation_factory: ActivationFactory.new(@score)
      )
    end
  end
end
