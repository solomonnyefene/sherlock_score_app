class RefreshSegmentWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'interactive', lock: :until_executed

  def perform(id)
    segment = Segment.find_by(id: id)
    return if segment.blank?
    segment.transaction do
      segment.product.query_connection do |connection|
        connection.transaction do
          Refreshers::Segment.new(segment, connection).refresh
        end
      end
    end
  end
end
