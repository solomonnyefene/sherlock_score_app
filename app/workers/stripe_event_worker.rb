# Verifies that an incoming Stripe webhook event is valid.  If valid,
# it fetches the current subscription status from Stripe and updates
# our local subscription cache.
class StripeEventWorker
  include Sidekiq::Worker

  def perform(payload, signature, stripe_event_id)
    unless valid_event?(payload, signature)
      log([
        'msg="Received invalid event."',
        "payload=#{payload.to_json}",
        "signature=#{signature.to_json}",
        "stripe_event_id=#{stripe_event_id.to_json}",
      ].join(" "), :error)
    end

    event = Stripe::Event.retrieve(stripe_event_id)
    stripe_subscription = Stripe::Subscription.retrieve(event.data.object.id)
    cached_subscription = Subscription.find_by_id(stripe_subscription.id)
    return if cached_subscription.blank?

    cached_subscription.update(
      status: stripe_subscription.status,
      stripe_subscription_item_id: stripe_subscription.items.data[0].id,
      stripe_plan_id: stripe_subscription.plan.id
    )
  rescue Stripe::APIConnectionError, Stripe::StripeError => e
    log([
      'msg="Error communicating with Stripe API"',
      "error=#{e.message}",
      "payload=#{payload.to_json}",
      "signature=#{signature.to_json}",
      "stripe_event_id=#{stripe_event_id.to_json}",
    ].join(" "), :error)
    raise
  end

  private

    def log(message, level = :info)
      logger.send(level, "#{self.class.name}: #{message}")
    end

    def valid_event?(payload, signature)
      Stripe::Webhook.construct_event(
        payload, signature, ENV["STRIPE_WEBHOOK_SECRET"]
      )
      true
    rescue JSON::ParserError => e
      log('msg="Invalid payload"', :error)
      false
    rescue Stripe::SignatureVerificationError => e
      log('msg="Invalid signature"', :error)
      false
    end
end
