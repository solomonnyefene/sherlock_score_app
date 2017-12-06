class MonitoredSegmentResultWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'sherlock'


  def perform(message)
    # Oj.generate({class:"MonitoredSegmentResultWorker",args:[Oj.generate({people:["gsamson@kissmetrics"]})],retry:true})
    @message = message

    # Constructs a message that includes everything BUT credentials.
    monitored_segments.each do |monitored_segment|
      connection_message = connection_worker_message(monitored_segment)
      klass = "#{connection_message[:provider]}Worker".camelize.safe_constantize
      return unless klass
      puts klass
      klass.perform_async(connection_message)
    end
  end

  private

  def result
    @result ||= Oj.load(@message)
  end

  def monitored_segments
    @monitored_segments ||= MonitoredSegment.find(result['sherlock_ids'])
  end

  def connection_worker_message(monitored_segment)
    {
      provider: monitored_segment.connection.provider,
      segment: monitored_segment.segment,
      connection_id: monitored_segment.connection.id,
      segment_config: monitored_segment.config,
      people: result['people']
    }
  end
end
