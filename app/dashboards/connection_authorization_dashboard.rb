require "administrate/base_dashboard"

class ConnectionAuthorizationDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    product: Field::BelongsTo,
    user: Field::BelongsTo,
    connections: Field::HasMany,
    id: Field::Number,
    credentials: Field::String.with_options(searchable: false),
    created_at: Field::DateTime,
    updated_at: Field::DateTime,
    integration: Field::String,
    metadata: Field::String.with_options(searchable: false),
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = [
    :id,
    :integration,
    :product,
    :user,
    :connections
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :integration,
    :product,
    :user,
    :connections,
    # XXX: do NOT show credentials
    # :credentials,
    :created_at,
    :updated_at,
    :metadata,
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :integration,
    :product,
    :user,
    :connections,
    # XXX: do NOT show credentials
    # :credentials,
    :metadata,
  ].freeze

  # Overwrite this method to customize how connection authorizations are displayed
  # across all pages of the admin dashboard.
  #
  def display_resource(connection_authorization)
    "Authorization ##{connection_authorization.id} (#{connection_authorization.integration})"
  end
end
