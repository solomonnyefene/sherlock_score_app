require "administrate/base_dashboard"

class ConnectionDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    connection_authorization: Field::BelongsTo,
    product: Field::BelongsTo,
    score: Field::BelongsTo,
    id: Field::Number,
    custom_segment_id: Field::Number,
    config: Field::String.with_options(searchable: false),
    active: Field::Boolean,
    default_segment: Field::Number,
    integration: Field::String,
    connection_histories: Field::HasMany,
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = [
    :id,
    :connection_authorization,
    :product,
    :score,
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :connection_authorization,
    :connection_histories,
    :product,
    :score,
    :custom_segment_id,
    :config,
    :active,
    :default_segment,
    :integration,
    
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :connection_authorization,
    :product,
    :score,
    :custom_segment_id,
    :config,
    :active,
    :default_segment,
    :integration,
  ].freeze

  # Overwrite this method to customize how connections are displayed
  # across all pages of the admin dashboard.
  #
  # def display_resource(connection)
  #   "Connection ##{connection.id}"
  # end
end
