# Schedules downstream, integration-specific workers and enriches their parameters
# with all required information. Querying for all data now prevents the underlying
# data from changing between now and when the downstream worker runs.
module Connections
  class RefreshWorker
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
        ].join(' '))
      end

      log(['msg="Authorized run"', "score_id=#{@score_id}"].join(' '), :info)

      product.query do |query|
        @query = query # FIXME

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

    def segments
      score.segments
    end

    def product
      @product ||= score&.product
    end

    def subscription
      @subscription ||= product&.account&.subscription
    end

    def authorized?
      subscription&.in_good_standing?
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
          worker.klass == WORKER[integration].to_s &&
            worker.args.first['score_id'].to_i == @score_id.to_i
        end.present?
      end

      def already_ran?(deliver_at)
        deliver_at.hour < now.hour
      end
    end

    concerning :DownstreamWorkerParameterEnrichment do
      def all_users
        @all_users ||= @query.users(
          profile_only: true,
          profile_id: score.id,
          adoption_lookback: score.lookback,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            email: true,
            group_id: true,
            segments: true,
            activation_rate: true,
            adoption_rate_overall: true,
            adoption_rate_recent: true,
            last_seen: true
          }
        ).all
      end

      def all_groups
        @all_groups ||= @query.groups(
          profile_only: true,
          profile_id: score.id,
          adoption_lookback: score.lookback,
          include: {
            id: true,
            tracking_id: true,
            name: true,
            total_users: true,
            active_users: true,
            active_user_percentage: true,
            segments: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            activation_rate: true,
            adoption_rate_overall: true,
            adoption_rate_recent: true,
            last_seen: true
          }
        ).all
      end

      def enrich_with_segment_names(subjects)
        segment_names = score.segments.pluck(:id, :name).each_with_object({}) do |(id, name), memo|
          memo[id] = name
        end

        subjects.map do |subject|
          names = subject['segments'].to_s.split(',').map { |id| segment_names[id.to_i] }
          subject.merge('segments' => names)
        end
      end

      def shared_params(connection)
        {
          connection_authorization_id: connection.connection_authorization_id,
          score_id: score_id,
          score_name: score.name,
          # FIXME: passing the full list of users and groups to downstream workers is silly, as these are passed
          #        through Redis as JSON. The lists might be huge. Each worker should instead select what it needs
          users: enrich_with_segment_names(all_users),
          groups: enrich_with_segment_names(all_groups)
        }
      end

      def slack_params_for(connection)
        {
          connection_authorization_id: connection.connection_authorization_id,
          score_id: score_id,
          config: connection.config
        }
      end

      def enrich_params_for(connection)
        case connection.integration.to_sym
        when :slack
          slack_params_for(connection)
        else
          shared_params(connection)
        end
      end
    end
  end
end
