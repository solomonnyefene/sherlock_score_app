# Verifies that an incoming Stripe webhook event is valid.  If valid,
# it fetches the current subscription status from Stripe and updates
# our local subscription cache.
class StripeEventWorker
  include Sidekiq::Worker

  def perform(payload, signature, stripe_event_id)
    if !valid_event?(payload, signature)
      log([
        'msg="Received invalid event."',
        "payload=#{payload.to_json}",
        "signature=#{signature.to_json}",
        "stripe_event_id=#{stripe_event_id.to_json}",
      ].join(' '), :error)
    end

    event = Stripe::Event.retrieve(stripe_event_id)
    stripe_subscription = Stripe::Subscription.retrieve(event.data.object.id)
    cached_subscription = Subscription.find(stripe_subscription.id)

    did_update = cached_subscription.update(
      status: stripe_subscription.status,
      stripe_subscription_item_id: stripe_subscription.items.data[0].id,
      stripe_plan_id: stripe_subscription.plan.id
    )

    if did_update
      log([
        'msg="Cached subscription successfully updated."',
        "subscription_id=#{stripe_subscription.id}",
        "new_status=#{stripe_subscription.status}",
        "stripe_subscription_item_id=#{stripe_subscription.items.data[0].id}",
        "stripe_plan_id=#{stripe_subscription.plan.id}",
      ].join(' '), :info)
    else
      log([
        'msg="Cached subscription did not update."',
        "subscription_id=#{stripe_subscription.id}",
        "new_status=#{stripe_subscription.status}",
        "stripe_subscription_item_id=#{stripe_subscription.items.data[0].id}",
        "stripe_plan_id=#{stripe_subscription.plan.id}",
      ].join(' '), :error)
    end
  rescue Stripe::APIConnectionError, Stripe::StripeError => e
    log([
      'msg="Error communicating with Stripe API"',
      "error=#{e.message}",
      "payload=#{payload.to_json}",
      "signature=#{signature.to_json}",
      "stripe_event_id=#{stripe_event_id.to_json}",
    ].join(' '), :error)
    raise
  end

  private

  def log(message, level = :info)
   logger.send(level, "#{self.class.name}: #{message}")
  end

  def valid_event?(payload, signature)
    Stripe::Webhook.construct_event(
      payload, signature, ENV['STRIPE_WEBHOOK_SECRET']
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
