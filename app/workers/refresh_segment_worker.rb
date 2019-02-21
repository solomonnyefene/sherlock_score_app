class RefreshSegmentWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'interactive', lock: :until_executed

  def perform(id)
    segment = Segment.find_by(id: id)

    Refreshers::Segment.refresh(segment)
  end
end
