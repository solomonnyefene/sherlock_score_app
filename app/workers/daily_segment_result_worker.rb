# Sprinkles the raw diff results with more data
# and fans it out to the connection workers.

class DailySegmentResultWorker
  QUANTILE_NAMES = [
    'Inactive',
    'Least Engaged',
    'Passive',
    'Engaged',
    'Most Engaged'
  ].freeze

  include Sidekiq::Worker
  sidekiq_options queue: 'sherlock'

  def perform(result)
    @result = result

    score.connection_configs.each do |config|
      provider = config.connection.provider
      klass = "#{provider}Worker".camelize.safe_constantize
      next unless klass

      klass.perform_async(connection_message(config))
    end
  end

  private

  def connection_message(config)
    {
      config: config.config,
      connection_id: config.connection_id,
      score_id: config.score_id,
      score_name: score_name,
      total_users: total_users,
      segments: segments
    }
  end

  def total_users
    result['total_users']
  end

  def bucketed_users
    result['bucketed_users']
  end

  def result
    @result
  end

  def score
    @score ||= Score.includes(connection_configs: :connection).find(result['score_id'])
  end

  def configs
    score.connection_configs.connection
  end

  def segments
    segments = bucketed_users.map do |bucket, users|
      {
        quantile: bucket.to_i,
        name: QUANTILE_NAMES[bucket.to_i],
        users: users
      }
    end

    segments.sort { |a, b| b[:quantile] <=> a[:quantile]  }
  end

  def score_name
    # TODO: Pull from the score record.
    'HARCODED SCORE NAME'
  end
end
