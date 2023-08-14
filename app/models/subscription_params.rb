# Public: SubscriptionParams contains the logic for generating the subscription
#         items payload for a Stripe:: Subscription API call.
#
#         Stripe doesn't mutate the plans associated to a subscription on an
#         update call. As a result we have to maintain the state of the plans
#         on our side and then make the appropriate changes via the API.
#
#         In order to change an existing subscription, we need to send new values
#         to the existing subscription items, identified by the ID Stripe
#         provides.
class SubscriptionParams
  def self.update(pricing_plan:, subscription:)
    new(pricing_plan: pricing_plan, subscription: subscription).update
  end

  def initialize(pricing_plan:, subscription:)
    self.pricing_plan = pricing_plan
    self.subscription = subscription
  end

  def update
    {
      items: [pricing_plan_item] + license_items
    }
  end

  private

    attr_accessor :pricing_plan, :subscription

    delegate :account, :subscription_items, to: :subscription

    def license_items
      return new_license_items if subscription_items.empty?

      previous_license_ids.each_with_index.map do |old_id, index|
        license = pricing_plan.plan_licenses[index]
        {
          id: subscription_items.find_by(stripe_plan_id: old_id)&.stripe_id,
          plan: license&.stripe_plan_id,
          quantity: license&.quantity_for(account),
        }
      end
    end

    def new_license_items
      pricing_plan.plan_licenses.map do |license|
        {
          plan: license.stripe_plan_id,
          quantity: license.quantity_for(account)
        }
      end
    end

    def previous?
      (previous_pricing_plan &&
       previous_pricing_plan_subscription_item.present?) ||
      subscription.stripe_subscription_item_id
    end

    def previous_license_ids
      previous_pricing_plan.plan_licenses.map(&:stripe_plan_id)
    end

    def previous_pricing_plan
      @previous_pricing_plan ||= subscription.pricing_plan
    end

    def previous_pricing_plan_subscription_item
      subscription_items.find_by(stripe_plan_id: previous_pricing_plan.stripe_plan_id)
    end

    def previous_plan_subscription_item_id
      subscription.stripe_subscription_item_id ||
        previous_pricing_plan_subscription_item.stripe_id
    end

    def pricing_plan_item
      item = { plan: pricing_plan.stripe_plan_id }
      item[:id] = previous_plan_subscription_item_id if previous?
      item
    end
end
