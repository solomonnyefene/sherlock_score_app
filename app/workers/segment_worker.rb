class SegmentWorker
  include Sidekiq::Worker

  def perform(product_id, config, payload)
    @payload = payload
    @config = config
    @product_id = product_id

    puts connection.credentials
    puts 'Hello from Segment Worker!'

    @segment = Providers::Segment.new(connection.credentials['access_token'])

    send_traits
  end

  private

  def send_traits
    @segment.batch([
      segment_trait,
      score_trait
    ])
  end

  def traits(userId)
    {
      type: 'track',
      userId: userId,
      traits: {}
    }
  end

  def connection
    @connection ||= Connection.where(product_id: @product_id, provider: 'segment').first
  end
end
