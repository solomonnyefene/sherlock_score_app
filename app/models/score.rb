class Score < ApplicationRecord
  belongs_to :product

  has_many :connection_configs

  validates :product, presence: true
  validates :config, presence: true
  validate :json_schema, if: :product

  def lookback_in_days
    config.symbolize_keys[:lookback].to_i / (24 * 60 * 60 * 1000)
  end

  def event_weights
    config.deep_symbolize_keys[:event_weights].to_a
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
