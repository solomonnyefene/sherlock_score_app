class MonitoredSegmentResultWorker
  QUANTILE_NAMES = [
    'Unengaged',
    'In Danger',
    'Passive',
    'Engaged',
    'Highly Engaged'
  ]

  include Sidekiq::Worker
  sidekiq_options queue: 'sherlock'

  def perform(message)
    # The Redis command to push to queue.
    # lpush queue:sherlock "{\"class\":\"MonitoredSegmentResultWorker\",\"args\":[\"{\\\"people\\\":[\\\"gsamson@kissmetrics\\\"],\\\"sherlock_id\\\":6}\"],\"retry\":true}"

    @message = message

    monitored_segment.config.each do | provider, provider_config |
      klass = "#{ provider }Worker".camelize.safe_constantize
      return unless klass

      klass.perform_async(provider_message provider)
    end
  end

  private

  def result
    @result ||= Oj.load(@message)
  end

  def monitored_segment
    @monitored_segment ||= MonitoredSegment.find(result['sherlock_id'])
  end

  def segment_name
    QUANTILE_NAMES[monitored_segment.segment - 1]
  end

  def score_name
    # TODO Pull from the score record.
    'HARCODED SCORE NAME'
  end

  def people
    result['people'].map { | person | person['identity'] }
  end

  def provider_message(provider)
    Oj.generate({
      score_id: monitored_segment.score_id,
      score_name: score_name,
      segment: monitored_segment.segment,
      segment_name: segment_name,
      segment_type: monitored_segment.segment_type,
      connection_id: monitored_segment.connection_id,
      config: monitored_segment.config[provider],
      people: people
    })
  end
end
