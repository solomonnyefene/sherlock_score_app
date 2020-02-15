require "administrate/base_dashboard"

class SubscriptionDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    account: Field::BelongsTo,
    id: Field::Number,
    status: Field::String,
    trial_end: Field::DateTime,
    last_four: Field::String,
    stripe_card_id: Field::String,
    stripe_customer_id: Field::String,
    stripe_subscription_id: Field::String,
    stripe_subscription_item_id: Field::String,
    stripe_plan_id: Field::String,
    subscription_items: Field::HasMany,
    pricing_plan: Field::BelongsTo
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = [
    :id,
    :account,
    :status,
    :trial_end,
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :account,
    :status,
    :trial_end,
    :last_four,
    :stripe_card_id,
    :stripe_customer_id,
    :stripe_subscription_id,
    :stripe_subscription_item_id,
    :stripe_plan_id,
    :subscription_items,
    :pricing_plan
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :trial_end,
  ].freeze

  # Overwrite this method to customize how subscriptions are displayed
  # across all pages of the admin dashboard.
  #
  def display_resource(subscription)
    "Subscription ##{subscription.id} - #{subscription.status}"
  end
end
