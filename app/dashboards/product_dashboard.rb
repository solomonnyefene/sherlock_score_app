require "administrate/base_dashboard"

class ProductDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    account: Field::BelongsTo,
    scores: Field::HasMany,
    connection_authorizations: Field::HasMany,
    connections: Field::HasMany,
    segments: Field::HasMany,
    id: Field::Number,
    km_product_id: Field::Number,
    km_auth_token: Field::String,
    created_at: Field::DateTime,
    updated_at: Field::DateTime,
    reporting_database: Field::String,
    km_key: Field::String,
    timezone: Field::String,
    name: Field::String,
    account_id_mapping: Field::String,
    account_display_name_mapping: Field::String,
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = [
    :id,
    :name,
    :account,
    :scores,
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :name,
    :account,
    :scores,
    :connection_authorizations,
    :km_product_id,
    :km_auth_token,
    :created_at,
    :reporting_database,
    :km_key,
    :timezone,
    :account_id_mapping,
    :account_display_name_mapping,
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :account,
    :km_product_id,
    :km_auth_token,
    :reporting_database,
    :km_key,
    :timezone,
    :name,
    :account_id_mapping,
    :account_display_name_mapping,
  ].freeze

  # Overwrite this method to customize how products are displayed
  # across all pages of the admin dashboard.
  #
  def display_resource(product)
    "Product ##{product.id} (#{product.name || product.account&.owner&.company || '?'})"
  end
end
