class SegmentWorker
  QUANTILE_NAMES = [
    'Least Engaged', # 0 - 24
    'Passive', # 25 - 49
    'Engaged', # 50 - 74
    'Most Engaged' # 75 -100
  ].freeze

  include Sidekiq::Worker

  def perform(product_id, config, payload)
    @payload = payload
    @config = config
    @product_id = product_id

    @segment = Providers::Segment.new(connection.credentials['access_token'])

    send_traits
  end

  private

  def people
    @payload['people']
  end

  def quantile
    @payload['parameters']['bucket']
  end

  def send_traits
    requests = people.map do |p|
      traits p['identity']
    end

    logger.info requests

    @segment.batch(requests)
  end

  def traits(user_id)
    {
      type: 'identify',
      userId: user_id,
      traits: {
        sherlock_segment: QUANTILE_NAMES[quantile - 1]
      }
    }
  end

  def connection
    @connection ||= Connection.where(product_id: @product_id, provider: 'segment').first
  end
end
