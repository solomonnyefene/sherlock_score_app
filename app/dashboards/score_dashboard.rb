require "administrate/base_dashboard"

class ScoreDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    product: Field::BelongsTo,
    connections: Field::HasMany,
    segments: Field::HasMany,
    id: Field::Number,
    config: Field::String.with_options(searchable: false),
    created_at: Field::DateTime,
    updated_at: Field::DateTime,
    name: Field::String,
    lookback: Field::Number,
    filter: Field::String.with_options(searchable: false),
    status: Field::String,
    status_message: Field::String,
    status_changed_at: Field::DateTime,
    last_refreshed_at: Field::DateTime,
  }.freeze

  # COLLECTION_ATTRIBUTES
  # an array of attributes that will be displayed on the model's index page.
  #
  # By default, it's limited to four items to reduce clutter on index pages.
  # Feel free to add, remove, or rearrange items.
  COLLECTION_ATTRIBUTES = [
    :id,
    :name,
    :product,
    :config,
    :lookback,
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :name,
    :product,
    :segments,
    :config,
    :filter,
    :lookback,
    :created_at,
    :status,
    :status_message,
    :status_changed_at,
    :last_refreshed_at,
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :name,
    :product,
    :config,
    :filter,
    :lookback,
  ].freeze

  # Overwrite this method to customize how scores are displayed
  # across all pages of the admin dashboard.
  #
  # def display_resource(score)
  #   "Score ##{score.id}"
  # end
end
