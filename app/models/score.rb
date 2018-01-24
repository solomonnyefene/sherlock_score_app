class Score < ApplicationRecord
  VALID_LOOKBACKS = [1, 7, 30].freeze
  belongs_to :product

  has_many :connection_configs

  validates :product, presence: true
  validates :config, presence: true
  validates :lookback_in_days, inclusion: { in: VALID_LOOKBACKS, message: "must be one of #{VALID_LOOKBACKS.join(', ')}" }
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

  def qapi
    @qapi ||= Kissmetrics::QAPI.new(product: product)
  end

  def json_schema
    response = qapi.validate(type: 'engagement_score', params: config)

    response[:messages].to_a.each do |message|
      errors.add(:base, message)
    end
  rescue Faraday::ParsingError
    errors.add(:base, 'Invalid or malformed engagement score config')
  rescue ::Kissmetrics::QAPI::BadRequest, ::Kissmetrics::QAPI::Error => e
    e.message.split(::Kissmetrics::QAPI::RaiseHttpException::DELIMITER).each do |message|
      errors.add(:base, message)
    end
  end
end
