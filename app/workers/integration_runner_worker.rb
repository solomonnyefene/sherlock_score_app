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

      klass.perform_async(connection_message(connection))
    end
  end

  private

  def connection_message(connection)
    {
      config: connection.config,
      connection_authorization_id: connection.connection_authorization_id,
      score_id: connection.score_id,
      score_name: 'Sherlock Score',
      users: segments_by_user
    }
  end

  def segments_by_user
    query_all_users.map do |user|

      segments = user['segments'].split(',')
      segments = segments.map do |definition|
        id, kind = definition.split(':')
        if kind === 'default'
          next DefaultSegments.new(score.id).find(id.to_i)
        else
          next Segment.find(id.to_i)
        end
      end

      user.deep_symbolize_keys.merge({
        segments: segments.map { |s| s.name }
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

  def query_joined_users
    connection.query(%[
      SELECT
        joined.*,
        last_value as email,
        ROUND(score * 100, 1) AS score
      FROM segment_users_joined joined
      LEFT JOIN current_user_scores_#{lookback}d USING (user_id)
      LEFT JOIN user_traits_resolved_values utrv
        ON utrv.user_id = joined.user_id
        AND utrv.trait_name = 'email';
    ].squish).to_a
  end

  def query_dropped_users
    connection.query(%[
      SELECT
      dropped.*,
        last_value as email,
        ROUND(score * 100, 1) AS score
      FROM segment_users_dropped dropped
      LEFT JOIN current_user_scores_#{lookback}d USING (user_id)
      LEFT JOIN user_traits_resolved_values utrv
        ON utrv.user_id = dropped.user_id
        AND utrv.trait_name = 'email';
    ].squish).to_a
  end

  def query_all_users
    @all_users ||= connection.query(%[
      SELECT
        user_id as id,
        segments,
        last_value as email,
        ROUND(score * 100, 1) AS score
      FROM users_segments
      LEFT JOIN current_user_scores_#{lookback}d USING (user_id)
      LEFT JOIN user_traits_resolved_values USING (user_id)
        WHERE trait_name = 'email';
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

  def lookback
    @lookback ||= score.lookback_in_days
  end
end
