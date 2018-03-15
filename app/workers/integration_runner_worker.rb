# Sprinkles the raw diff results with more data
# and fans it out to the connection workers.

class IntegrationRunnerWorker
  QUANTILE_NAMES = [
    'Inactive',
    'Least Engaged',
    'Passive',
    'Engaged',
    'Most Engaged'
  ].freeze

  include Sidekiq::Worker

  attr_reader :product_id, :score_id

  def perform(product_id, score_id)
    @product_id = product_id
    @score_id = score_id

    #TODO Subscription check!

    score.connections.each do |connection|
      next unless connection.active

      klass = "#{connection.integration}Worker".camelize.safe_constantize
      next unless klass

      puts connection_message(connection)

      #klass.perform_async(connection_message(connection))
    end
  end

  private

  def connection_message(connection)
    {
      config: connection.config,
      connection_authorization_id: connection.connection_authorization_id,
      score_id: connection.score_id,
      score_name: 'Sherlock Score',
      result: connection.integration === 'slack' ? diffs_by_segment : segments_by_users
    }
  end

  def segments_by_users
    query_all_users.map do |user|

      definitions = user['definitions'].split(',')
      segments = definitions.map do |definition|
        id, kind = definition.split(':')
        if kind === 'default'
          DefaultSegments.new(score.id).find(id)
        else
          Segment.find(id)
        end
      end

      user.merge({
        segments: segment.map { |s| s.pluck(:id, :kind) }
      })
    end
  end

  def diffs_by_segment
    all_segments.map do |segment|
      old_population = query_population_users segment.id, segment.kind, 'old'
      new_population = query_population_users segment.id, segment.kind, 'new'

      dropped = old_population - new_population
      joined = new_population - old_population

      {
        segment_id: segment.id,
        segment_kind: segment.kind,
        dropped: dropped,
        joined: joined
      }
    end
  end


  def all_segments
    @all_segments ||= DefaultSegments.new(score.id).all + product.segments
  end

  def query_segment_users(id, kind, version)
    composite = connection.escape("#{id}:#{kind}:#{version}")

    connection.query(%[
      SELECT user_id
      FROM population_users
      WHERE population_id = (SELECT id FROM populations WHERE definition = '#{ composite }' )
    ].squish).to_a.map { |r| r['user_id'] }
  end

  def query_all_users
    @all_users ||= connection.query(%[
      SELECT user_id, GROUP_CONCAT(definition) AS definitions
      FROM population_users
        JOIN populations ON id = population_id
      WHERE population_id IN ( SELECT id FROM populations WHERE definition LIKE '%:new' )
      GROUP BY user_id;
    ].squish).to_a
  end

  def connection
    @connection ||= ReportingDB::Connection.new(product.reporting_database)
  end

  def db
    @db ||= product.reporting_database
  end

  def product
    @product ||= Product.find_by(id: product_id)
  end

  def score
    @score ||= Score.find(score_id)
  end

  def segment
    @segment ||= segment_kind === 'custom' ? Segment.find(segment_id) : DefaultSegments.new(score.id).find(segment_id)
  end

  def lookback
    @lookback ||= score.lookback_in_days
  end
end
