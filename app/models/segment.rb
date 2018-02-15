class Segment < ApplicationRecord
  belongs_to :product
  belongs_to :created_by_user, class_name: 'User'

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

  def qapi_errors
    qapi = Kissmetrics::QAPI.new(product: product)
    response = qapi.validate(type: 'people_search', params: config)
    response[:messages].to_a
  rescue Kissmetrics::QAPI::BadRequest, Kissmetrics::QAPI::Error, Faraday::ParsingError => e
    [e.message]
  end

  def config_conforms_to_spec
    qapi_errors.to_a.each { |message| errors.add(:filter_definition, message.downcase) }
  end
end
