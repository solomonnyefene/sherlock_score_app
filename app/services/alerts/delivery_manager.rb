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
        traits: customer_traits(:user),
        include: {
          id: true,
          tracking_id: true,
          name: true,
          email: true,
          score: true,
          score_change: true,
          group_name: display_traits_mask.include?(:group_name) || @alert.new_user_alert?,
          group_id: display_traits_mask.include?(:group_name) || @alert.new_user_alert?, # the include is not a typo; it's so we can build a link
          segments: display_traits_mask.include?(:segments),
          first_seen: display_traits_mask.include?(:first_seen),
          last_seen: display_traits_mask.include?(:last_seen),
          activation_rate: display_traits_mask.include?(:activation_rate) || @alert.activation_alert?,
          adoption_rate_recent: display_traits_mask.include?(:adoption_rate_recent),
          adoption_rate_overall: display_traits_mask.include?(:adoption_rate_overall)
        },
      ).map(&:symbolize_keys)
    end

    def enriched_groups(ids)
      query.groups(
        profile_id: @score.id,
        group_id: ids,
        traits: customer_traits(:group),
        include: {
          id: true,
          tracking_id: true,
          name: true,
          score: true,
          score_change: true,
          total_users: display_traits_mask.include?(:total_users),
          active_users: display_traits_mask.include?(:active_users),
          active_user_percentage: display_traits_mask.include?(:active_user_percentage),
          segments: display_traits_mask.include?(:segments),
          first_seen: display_traits_mask.include?(:first_seen),
          last_seen: display_traits_mask.include?(:last_seen),
          activation_rate: display_traits_mask.include?(:activation_rate) || @alert.activation_alert?,
          adoption_rate_recent: display_traits_mask.include?(:adoption_rate_recent),
          adoption_rate_overall: display_traits_mask.include?(:adoption_rate_overall)
        },
      ).map(&:symbolize_keys)
    end

    def display_traits
      @alert.display_traits || @alert.default_display_traits
    end

    def customer_traits(scope)
      prefix = "#{scope}_trait_"
      display_traits.select { |t| t.start_with?(prefix) }.map { |t| t[prefix.length..-1].to_i }.sort
    end

    def display_traits_mask
      @display_traits_mask ||= display_traits.map { |trait| [trait.to_sym, true] }.to_h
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
