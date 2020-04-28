require "administrate/base_dashboard"

class AlertDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    activation: Field::BelongsTo,
    connection_authorization: Field::BelongsTo,
    product: Field::BelongsTo,
    score: Field::BelongsTo,
    segment: Field::BelongsTo,
    target: Field::HasOne,
    action_histories: Field::HasMany,
    id: Field::Number,
    name: Field::String,
    live: Field::Boolean,
    filter_type: Field::String,
    channel: Field::String,
    frequency: Field::String,
    scope: Field::String,
    activation_filter: Field::String.with_options(searchable: false),
    score_filter: Field::String.with_options(searchable: false),
    custom_filter: Field::String.with_options(searchable: false),
    new_user_action: Field::String,
    slack_channel_id: Field::String,
    display_traits: Field::String.with_options(searchable: false),
    created_at: Field::DateTime,
    updated_at: Field::DateTime,
    refreshed_at: Field::DateTime,
    delivered_at: Field::DateTime,
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = %i[
    id
    name
    product
    score
    target
    frequency
    live
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = %i[
    activation
    connection_authorization
    product
    score
    segment
    target
    action_histories
    id
    name
    live
    filter_type
    channel
    frequency
    scope
    activation_filter
    score_filter
    custom_filter
    new_user_action
    slack_channel_id
    display_traits
    created_at
    updated_at
    refreshed_at
    delivered_at
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = %i[
    activation
    connection_authorization
    product
    score
    segment
    target
    action_histories
    name
    live
    filter_type
    channel
    frequency
    scope
    activation_filter
    score_filter
    custom_filter
    new_user_action
    slack_channel_id
    display_traits
    refreshed_at
    delivered_at
  ].freeze

  # COLLECTION_FILTERS
  # a hash that defines filters that can be used while searching via the search
  # field of the dashboard.
  #
  # For example to add an option to search for open resources by typing "open:"
  # in the search field:
  #
  #   COLLECTION_FILTERS = {
  #     open: ->(resources) { where(open: true) }
  #   }.freeze
  COLLECTION_FILTERS = {}.freeze

  # Overwrite this method to customize how alerts are displayed
  # across all pages of the admin dashboard.
  #
  # def display_resource(alert)
  #   "Alert ##{alert.id}"
  # end
end
