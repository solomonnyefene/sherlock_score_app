class SingleSegmentWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(id)
    segment = Segment.find_by(id: id)

    Segments::Collector.collect(segment)
  end
end
