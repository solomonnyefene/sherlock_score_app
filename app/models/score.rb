class Score < ApplicationRecord
  VALID_LOOKBACKS = [1, 7, 30].freeze

  belongs_to :product

  has_many :connections, :dependent => :destroy
  has_many :segments, :dependent => :destroy

  delegate :account, to: :product

  validates :product, presence: true
  validate :config_conforms_to_spec, if: :config?
  validates :lookback, inclusion: { in: VALID_LOOKBACKS, message: "must be one of #{VALID_LOOKBACKS.map(&:inspect).join(', ')}" }

  include AsynchronouslyUpdatable

  def config?
    config.present?
  end

  def lookback_in_days
    config_hash[:lookback].to_i / (24 * 60 * 60 * 1000)
  end

  def event_weights
    config_hash[:event_weights].to_a
  end

  def event_ids_and_weights(db)
    event_weights.map do |pair|
      name = pair[:filter][:event]
      id = db.id_for_event(name)
      raise "No reporting DB event named '#{name}'" unless id

      { id: id, weight: pair[:weight] }
    end
  end

  def config_hash
    config.to_h.deep_symbolize_keys
  end

  def events
    event_weights.map { |event_weight| event_weight[:filter][:event] }
  end

  def filter_tree(db)
    return unless filter.present?

    FilterTree::Filter.from_type(
      db: db,
      timezone: product.timezone,
      scope: 'user',
      **filter.to_h.deep_symbolize_keys
    )
  end

  private

  def config_conforms_to_spec
    db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
    begin
      filter_tree = FilterTree::ScoreConfig.new(
        db: db,
        timezone: product.timezone,
        **config_hash
      )

      if filter_tree.invalid?
        filter_tree.errors.full_messages.each do |message|
          errors.add(:base, message)
        end
      end
    ensure
      db.close
    end
  end
end
