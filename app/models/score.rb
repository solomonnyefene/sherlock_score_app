class Score < ApplicationRecord
  VALID_LOOKBACKS = [1, 7, 30].freeze
  belongs_to :product

  has_many :connections

  delegate :account, to: :product

  validates :product, presence: true
  validates :config, presence: true
  validates :lookback_in_days, inclusion: {
    in: VALID_LOOKBACKS,
    message: "must be one of #{VALID_LOOKBACKS.join(', ')}"
  }
  validate :json_schema, if: :product

  def lookback_in_days
    config_hash[:lookback].to_i / (24 * 60 * 60 * 1000)
  end

  def event_weights
    config_hash[:event_weights].to_a
  end

  def config_hash
    config.to_h.deep_symbolize_keys
  end

  def events
    event_weights.map { |event_weight| event_weight[:filter][:event] }
  end

  private

  def json_schema
    db = ReportingDB::Connection.new(product.reporting_database)
    score_config = FilterTree::ScoreConfig.new(
      db: db,
      timezone: product.timezone,
      **config_hash
    )

    if score_config.invalid?
      score_config.errors.full_messages.each do |message|
        errors.add(:base, message)
      end
    end

    db.close
  end
end
