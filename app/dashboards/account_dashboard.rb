require "administrate/base_dashboard"

class AccountDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    accounts_users: Field::HasMany,
    users: Field::HasMany,
    products: Field::HasMany,
    subscription: Field::HasOne,
    id: Field::Number,
    km_account_id: Field::Number,
    created_at: Field::DateTime,
    updated_at: Field::DateTime,
    monthly_active_users_allowed: Field::Number,
    scoring_profiles_allowed: Field::Number,
    seats_allowed: Field::Number,
    custom_segments_allowed: Field::Number,
    integrated_segment: Field::Boolean,
    account_limit: Field::HasOne
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = [
    :id,
    :users,
    :products,
    :subscription,
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :users,
    :products,
    :subscription,
    :km_account_id,
    :created_at,
    :monthly_active_users_allowed,
    :scoring_profiles_allowed,
    :seats_allowed,
    :custom_segments_allowed,
    :integrated_segment,
    :account_limit
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :monthly_active_users_allowed,
    :scoring_profiles_allowed,
    :seats_allowed,
    :custom_segments_allowed,
    :integrated_segment,
  ].freeze

  # Overwrite this method to customize how accounts are displayed
  # across all pages of the admin dashboard.
  #
  def display_resource(account)
    "Account ##{account.id} (#{account.products&.first&.name || account.owner&.company || '?'})"
  end
end
