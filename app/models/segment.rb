class Segment < ApplicationRecord
  belongs_to :product
  belongs_to :score
  belongs_to :created_by_user, class_name: 'User', optional: :default_segment_id?

  delegate :account, to: :product

  attribute :kind, :string, default: 'custom'

  validates :product_id, presence: true
  validates :created_by_user_id, presence: true, unless: :default_segment_id?
  validates :name, presence: true, unless: :default_segment_id?
  validates :filter_definition, presence: true, unless: :default_segment_id?
  validate :config_conforms_to_spec, if: :config?

  def config
    filter_definition.to_h.deep_symbolize_keys
  end

  def config?
    config.present?
  end

  def created_by_user_id
    if default_segment_id?
      nil
    else
      self[:created_by_user_id]
    end
  end

  def name
    if default_segment_id?
      default_segment[:name]
    else
      self[:name]
    end
  end

  def filter_definition
    if default_segment_id?
      default_segment[:filter_definition]
    else
      self[:filter_definition]
    end
  end

  def kind
    if default_segment_id?
      'default'
    else
      'custom'
    end
  end

  def scope
    config[:scope] || "user"
  end

  private

  def default_segment
    @default_segment ||= DefaultSegments.new(product.scores.first.id).find(self[:default_segment_id])
  end

  def product
    @product ||= Product.includes(:scores).find(self[:product_id])
  end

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
