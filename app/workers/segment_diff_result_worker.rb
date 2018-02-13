# Sprinkles the raw diff results with more data
# and fans it out to the connection workers.

class SegmentDiffResultWorker
  QUANTILE_NAMES = [
    'Inactive',
    'Least Engaged',
    'Passive',
    'Engaged',
    'Most Engaged'
  ].freeze

  include Sidekiq::Worker
  sidekiq_options queue: 'sherlock'

  attr_reader :result

  def perform(result)
    @result = result

    score.connections.each do |connection|
      next unless connection.active

      klass = "#{connection.integration}Worker".camelize.safe_constantize
      next unless klass

      klass.perform_async(connection_message(connection))
    end
  end

  private

  def connection_message(connection)
    {
      config: connection.config,
      connection_authorization_id: connection.connection_authorization_id,
      score_id: connection.score_id,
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

  def score
    @score ||= Score.includes(:connections).find(result['score_id'])
  end

  def segments
    s = bucketed_users.map do |bucket, users|
      {
        quantile: bucket.to_i,
        name: QUANTILE_NAMES[bucket.to_i],
        users: users
      }
    end

    s.sort { |a, b| b[:quantile] <=> a[:quantile] }
  end

  def score_name
    # TODO: Pull from the score record.
    'HARCODED SCORE NAME'
  end
end
