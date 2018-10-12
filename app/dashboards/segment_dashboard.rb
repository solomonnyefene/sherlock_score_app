require "administrate/base_dashboard"

class SegmentDashboard < Administrate::BaseDashboard
  # ATTRIBUTE_TYPES
  # a hash that describes the type of each of the model's fields.
  #
  # Each different type represents an Administrate::Field object,
  # which determines how the attribute is displayed
  # on pages throughout the dashboard.
  ATTRIBUTE_TYPES = {
    product: Field::BelongsTo,
    score: Field::BelongsTo,
    id: Field::Number,
    name: Field::String,
    scope: Field::String,
    status: Field::String,
    status_message: Field::String,
    status_changed_at: Field::DateTime,
    default: Field::Boolean,
    filter_definition: Field::String.with_options(searchable: false),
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
    :status,
    :default,
  ].freeze

  # SHOW_PAGE_ATTRIBUTES
  # an array of attributes that will be displayed on the model's show page.
  SHOW_PAGE_ATTRIBUTES = [
    :id,
    :name,
    :product,
    :default,
    :status,
    :status_message,
    :status_changed_at,
    :filter_definition,
    :scope,
  ].freeze

  # FORM_ATTRIBUTES
  # an array of attributes that will be displayed
  # on the model's form (`new` and `edit`) pages.
  FORM_ATTRIBUTES = [
    :name,
    :filter_definition,
    :status,
    :status_message,
    :status_changed_at,
    :scope,
  ].freeze

  # Overwrite this method to customize how segments are displayed
  # across all pages of the admin dashboard.
  #
  # def display_resource(segment)
  #   "Segment ##{segment.id}"
  # end
end
