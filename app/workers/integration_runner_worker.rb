# Sprinkles the raw diff results with more data
# and fans it out to the connection workers.

class IntegrationRunnerWorker
  include Sidekiq::Worker

  attr_reader :product_id, :score_id

  def perform(product_id, score_id)
    @product_id = product_id
    @score_id = score_id

    return unless authorized?

    score.connections.active.each do |connection|
      klass = "#{connection.integration}Worker".camelize.safe_constantize
      next unless klass

      if connection.integration === 'slack'
        next if scheduled_slack_worker
        Time.use_zone(product.timezone) do
          next if Time.zone.now.hour >= 9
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
      config: connection.config, # Only used by Slack
      connection_authorization_id: connection.connection_authorization_id,
      score_id: score.id,
      score_name: score.name,
      users: segments_by_subject("user"),
      diffs: diffs_by_segment, # Only used by Slack
      groups: segments_by_subject("group"),
      sf_trait_values: connection.integration == 'salesforce' ? sf_trait_values(connection.connection_authorization) : []
    }
  end

  def sf_trait_values(connection_authorization)
    trait_name = connection_authorization.metadata.dig('mapping', 'traitName')
    return [] if trait_name.nil?

    @sf_trait_values ||= connection.trait_for_all_groups(trait_name)
  end

  def segments_by_subject(scope)
    subjects = scope === "group" ? query_all_groups : query_all_users

    subjects = subjects.map do |subject|

      segment_ids = subject['segments'].split(',')
      segments = segment_ids.map do |id|
        ::Segment.where(id: id.to_i, score_id: score.id).first
      end

      subject.deep_symbolize_keys.merge({
        segments: segments.compact.map { |s| s.name }
      })
    end

    subjects.select { |s| !s[:segments].empty? }
  end

  def diffs_by_segment
    all_user_segments.map do |segment|
      {
        segment_id: segment.id,
        segment_kind: segment.kind,
        dropped: query_dropped_subjects(segment.id),
        joined: query_joined_subjects(segment.id)
      }
    end
  end

  def all_user_segments
    @all_user_segments ||= product.segments.where(score_id: score_id).select { |s| s.scope === "user" }
  end

  def query_joined_subjects(segment_id)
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

  def query_dropped_subjects(segment_id)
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

  def query_all_groups
    @all_groups ||= connection.query(%[
      SELECT
      groups.group_id as id,
        segments,
        tracking_id,
        n.last_value as name,
        ROUND(score_today * 100, 1) AS score
      FROM groups_segments groups
      LEFT JOIN current_group_score_trends_#{lookback}d USING (group_id, profile_id)
      LEFT JOIN groups g ON g.id = groups.group_id
      LEFT JOIN group_traits_resolved_values n
        ON n.group_id = groups.group_id
        AND n.trait_name = 'name'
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

  def subscription
    @subscription ||= product&.account&.subscription
  end

  def authorized?
    subscription&.in_good_standing? && !subscription&.watson?
  end

  def score
    @score ||= Score.find(score_id)
  end

  def lookback
    @lookback ||= score.lookback
  end
end
