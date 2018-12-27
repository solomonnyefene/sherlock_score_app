# Schedules downstream, integration-specific workers and enriches their parameters
# with all required information. Querying for all data now prevents the underlying
# data from changing between now and when the downstream worker runs.
#
# TODO: with the new realtime pipeline, we should push all queries into their
# respective downstream workers to avoid embedding large JSON blobs in redis
class IntegrationRunnerWorker
  include Sidekiq::Worker

  WORKER = {
    appcues: AppcuesWorker,
    intercom: IntercomFanoutWorker,
    salesforce: SalesforceFanoutWorker,
    segment: SegmentWorker,
    slack: SlackDailySummaryWorker,
  }.freeze

  RECEIVE_SLACK_AT = 9 # a.m.

  attr_reader :score_id

  def perform(score_id)
    @score_id = score_id

    if !authorized?
      return log([
        'msg="Unauthorized run."',
        "score_id=#{@score_id}",
        "subscription=#{subscription&.id}",
        "is_in_good_standing=#{subscription&.in_good_standing?}",
        "is_watson=#{subscription&.watson?}",
      ].join(' '))
    end

    log(['msg="Authorized run"', "score_id=#{@score_id}"].join(' '), :info)

    with_reporting_db do
      score.connections.active.connectable.each do |connection|
        integration = connection.integration.to_sym
        worker = WORKER[integration]
        deliver_at = schedule_delivery_for(integration)

        if should_deliver?(integration, deliver_at)
          log([
            'msg="Delivering to downstream worker."',
            "score_id=#{@score_id}",
            "integration=#{integration}",
            "worker=#{worker}",
            "deliver_at=#{deliver_at}",
          ].join(' '), :info)

          worker.perform_at(deliver_at.to_f, enrich_params_for(connection))
        else
          log([
            'msg="Delivery is aready scheduled. Skipping."',
            "score_id=#{@score_id}",
            "integration=#{integration}",
          ].join(' '), :info)
        end
      end
    end
  end

  private

  def log(message, level = :error)
    Rails.logger.send(level, "#{self.class}: #{message}")
  end

  def score
    @score ||= Score.find_by(id: score_id)
  end

  def product
    @product ||= score&.product
  end

  def subscription
    @subscription ||= product&.account&.subscription
  end

  def authorized?
    subscription&.in_good_standing? && !subscription&.watson?
  end

  def with_reporting_db(&_block)
    @db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

    begin
      yield @db
    ensure
      @db.close
    end
  end

  concerning :IntegrationScheduling do
    def should_deliver?(integration, deliver_at)
      case integration
      when :slack
        !already_scheduled?(integration) && !already_ran?(deliver_at)
      else
        true
      end
    end

    def now
      Time.use_zone(product.timezone) { Time.zone.now }
    end

    def schedule_delivery_for(integration)
      case integration
      when :slack
        now.change(hour: RECEIVE_SLACK_AT, min: 0)
      else
        now
      end
    end

    def already_scheduled?(integration)
      Sidekiq::ScheduledSet.new.find do |worker|
        worker.klass == WORKER[integration] &&
          worker.args.first['score_id'].to_i == @score_id.to_i
      end.present?
    end

    def already_ran?(deliver_at)
      deliver_at.hour < now.hour
    end
  end

  concerning :DownstreamWorkerParameterEnrichment do
    def all_users
      @all_users ||= @db.all_users(profile_id: score.id, lookback: score.lookback)
    end

    def all_groups
      @all_groups ||= @db.all_groups(
        trait_scope: product.display_trait_scope,
        display_trait: product.display_trait,
        id_trait: product.id_trait,
        profile_id: score.id,
        lookback: score.lookback
      )
    end

    def enrich_with_segment_names(subjects)
      subjects.map do |subject|
        segment_ids = subject['segments'].to_s.split(',')
        segment_names = score.segments.where(id: segment_ids).pluck(:name)

        subject.merge('segments' => segment_names)
      end
    end

    def shared_params(connection)
      {
        connection_authorization_id: connection.connection_authorization_id,
        score_id: score_id,
        score_name: score.name,
        users: enrich_with_segment_names(all_users),
        groups: enrich_with_segment_names(all_groups)
      }
    end

    def diffs_by_segment
      score.segments.user.map do |segment|
        {
          segment_id: segment.id,
          segment_kind: segment.default? ? 'default' : 'custom',
          dropped: @db.dropped_subjects(
            segment_id: segment.id,
            profile_id: score.id,
            lookback: score.lookback
          ),
          joined: @db.joined_subjects(
            segment_id: segment.id,
            profile_id: score.id,
            lookback: score.lookback
          )
        }
      end
    end

    def slack_params_for(connection)
      {
        config: connection.config,
        diffs: diffs_by_segment
      }
    end

    def salesforce_trait_values(connection)
      auth = connection.connection_authorization
      trait_name = auth.metadata.dig('mapping', 'traitName')

      trait_name ? @db.trait_for_all_groups(trait_name) : []
    end

    def salesforce_params_for(connection)
      { sf_trait_values: salesforce_trait_values(connection) }
    end

    def enrich_params_for(connection)
      case connection.integration.to_sym
      when :slack
        shared_params(connection).merge(slack_params_for(connection))
      when :salesforce
        shared_params(connection).merge(salesforce_params_for(connection))
      else
        shared_params(connection)
      end
    end
  end
end
