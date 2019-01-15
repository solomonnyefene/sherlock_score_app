class SingleSegmentWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(id)
    segment = Segment.find_by(id: id)

    Refreshers::SegmentSubjects.refresh(segment)
  end
end
