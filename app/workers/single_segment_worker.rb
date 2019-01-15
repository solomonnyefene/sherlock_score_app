class SingleSegmentWorker
  include Sidekiq::Worker

  def perform(id)
    segment = Segment.find_by(id: id)

    Segments::Collector.collect(segment)
  end
end
