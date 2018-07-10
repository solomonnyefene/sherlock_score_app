# Sprinkles the raw diff results with more data
# and fans it out to the connection workers.

class IntegrationRunnerWorker

  include Sidekiq::Worker

  attr_reader :product_id, :score_id

  def perform(product_id, score_id)
    @product_id = product_id
    @score_id = score_id

    score.connections.each do |connection|
      next unless (connection.active && product.account.subscription.in_good_standing? && !product.account.subscription.watson?)
      klass = "#{connection.integration}Worker".camelize.safe_constantize
      next unless klass

      if connection.integration === 'slack'
        next if scheduled_slack_worker
        Time.use_zone(product.timezone) do
          klass.perform_at(Time.zone.now.change({hour: 9, min: 0}).to_f, connection_message(connection))
        end
      else
        klass.perform_async(connection_message(connection))
      end
    end
  end

  private

  def scheduled_slack_worker
    @ssw ||= Sidekiq::ScheduledSet.new
    @ssw.find { |set| set.args[0]['score_id'] === score_id }
  end

  def connection_message(connection)
    {
      config: connection.config,
      connection_authorization_id: connection.connection_authorization_id,
      score_id: connection.score_id,
      score_name: score.name,
      users: segments_by_user,
      diffs: diffs_by_segment,
      groups: groups,
      sf_trait_values: connection.integration == 'salesforce' ? sf_trait_values(connection.connection_authorization) : []
    }
  end

  def sf_trait_values(connection_authorization)
    trait_name = connection_authorization.metadata.dig('mapping', 'traitName')
    return [] if trait_name.nil?

    @sf_trait_values ||= connection.trait_for_all_groups(trait_name)
  end

  def groups
    return [] unless product.account_id_mapping === 'group id'
    connection.groups(
      score_id,
      display_trait: product.account_display_name_mapping || 'name',
      trait_scope: product.account_id_mapping === 'group id' ? 'group' : 'user',
      limit: 18_446_744_073_709_551_615
    )
  end

  def segments_by_user
    query_all_users.map do |user|

      segment_ids = user['segments'].split(',')
      segments = segment_ids.map do |id|
        ::Segment.find(id.to_i)
      end

      user.deep_symbolize_keys.merge({
        segments: segments.map { |s| s.name }
      })
    end
  end

  def diffs_by_segment
    all_segments.map do |segment|
      {
        segment_id: segment.id,
        segment_kind: segment.kind,
        dropped: query_dropped_users(segment.id),
        joined: query_joined_users(segment.id)
      }
    end
  end


  def all_segments
    @all_segments ||= product.segments
  end

  def query_joined_users(segment_id)
    connection.query(%[
      SELECT
        users.user_id as id,
        c.last_value as customer_id,
        e.last_value as email,
        ROUND(score * 100, 1) AS score
      FROM segment_users_joined users
      LEFT JOIN current_user_scores_#{lookback}d USING (user_id, profile_id)
      LEFT JOIN user_traits_resolved_values c
        ON c.user_id = users.user_id
        AND c.trait_name = 'customer_id'
      LEFT JOIN user_traits_resolved_values e
        ON e.user_id = users.user_id
        AND e.trait_name = 'email'
      WHERE segment_id = ? AND profile_id = ?;
    ].squish, segment_id, score_id).to_a
  end

  def query_dropped_users(segment_id)
    connection.query(%[
      SELECT
        users.user_id as id,
        c.last_value as customer_id,
        e.last_value as email,
        ROUND(score * 100, 1) AS score
      FROM segment_users_dropped users
      LEFT JOIN current_user_scores_#{lookback}d USING (user_id, profile_id)
      LEFT JOIN user_traits_resolved_values c
        ON c.user_id = users.user_id
        AND c.trait_name = 'customer_id'
      LEFT JOIN user_traits_resolved_values e
        ON e.user_id = users.user_id
        AND e.trait_name = 'email'
        WHERE segment_id = ? AND profile_id = ?;
    ].squish, segment_id, score_id).to_a
  end

  def query_all_users
    @all_users ||= connection.query(%[
      SELECT
        users.user_id as id,
        segments,
        c.last_value as customer_id,
        e.last_value as email,
        ROUND(score * 100, 1) AS score
      FROM users_segments users
      LEFT JOIN current_user_scores_#{lookback}d USING (user_id, profile_id)
      LEFT JOIN user_traits_resolved_values c
        ON c.user_id = users.user_id
        AND c.trait_name = 'customer_id'
      LEFT JOIN user_traits_resolved_values e
        ON e.user_id = users.user_id
        AND e.trait_name = 'email'
      WHERE profile_id = ?;
    ].squish, score_id).to_a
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
    @lookback ||= score.lookback
  end
end
