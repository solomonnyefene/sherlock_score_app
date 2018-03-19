class Segment < ApplicationRecord
  belongs_to :product
  belongs_to :created_by_user, class_name: 'User'

  delegate :account, to: :product

  attribute :kind, :string, default: 'custom'

  validates :product_id, presence: true
  validates :created_by_user_id, presence: true
  validates :name, presence: true
  validates :filter_definition, presence: true
  validate :config_conforms_to_spec, if: :config?

  def config
    filter_definition.to_h.deep_symbolize_keys
  end

  def config?
    config.present?
  end

  private

  def config_conforms_to_spec
    db = ReportingDB::Connection.new(product.reporting_database)
    filter_tree = FilterTree::Filter.from_type(
      db: db,
      timezone: product.timezone,
      **config
    )

    if filter_tree.invalid?
      filter_tree.errors.full_messages.each do |message|
        errors.add(:base, message)
      end
    end

    db.close
  end
end
