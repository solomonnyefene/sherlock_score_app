# Schedules downstream, integration-specific workers and enriches their parameters
# with all required information. Querying for all data now prevents the underlying
# data from changing between now and when the downstream worker runs.
module Connections
  class NilWorker; end
  class RefreshWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker
    include Enrichment

    WORKERS = {
      appcues: AppcuesWorker,
      hubspot: HubspotWorker,
      intercom: IntercomFanoutWorker,
      salesforce: SalesforceFanoutWorker,
      segment: SegmentWorker,
      pipedrive: PipedriveWorker,
      copper: CopperWorker
    }.freeze

    # Number of records passed per downstream worker.
    #
    UPDATES_PER_WORKER = {
      copper:  1,   # Copper does not currently offer a batch API.
      hubspot: 100  # Hubspot's batch API accepts 100 records per update.
    }.freeze

    WORKER_USER_TRAITS = {
      hubspot: [
        "hubspot_id",
        "hubspot_portal_id",
        "hubspot_owner_email",
        "hubspot_owner_name",
        "hubspot_profile_url",
        "hubspot_lifecycle_stage"
      ],
      copper: [
        "copper_id",
        "copper_profile_url",
        "copper_entity_type",
        "copper_assignee_id"
      ]
    }

    WORKER_GROUP_TRAITS = {
      hubspot: [
        "hubspot_id",
        "hubspot_portal_id",
        "hubspot_owner_email",
        "hubspot_owner_name"
      ],
      copper: [
        "copper_id",
        "copper_profile_url"
      ]
    }

    sidekiq_throttle({
      concurrency: {
        limit: 1
      }
    })

    def perform(params)
      params.symbolize_keys!
      self.params = params
      self.full = params[:full] || false
      self.integrations = params[:integrations] || WORKERS.keys
      self.score_id = params[:score_id]

      unless authorized?
        log("Unauthorized run. score_id=#{score_id} subscription=#{subscription&.id} is_in_good_standing=#{subscription&.in_good_standing?}")
        return
      end

      log("Authorized run score_id=#{score_id}", :info)

      product.query do |query|
        @query = query # FIXME

        score.connections.where(integration: integrations).active.connectable.each do |connection|
          integration = connection.integration.to_sym
          worker = WORKERS[integration]
          next unless worker

          deliver_at = schedule_delivery_for(integration)

          if !should_deliver?(integration, deliver_at)
            log("Delivery is aready scheduled. Skipping. score_id=#{score_id} integration=#{integration}")
            next
          end
          log("Delivering to downstream worker score_id=#{score_id} integration=#{integration} worker=#{worker} deliver_at=#{deliver_at}", :info)
          @current_enriched_users = enriched_users
          @current_enriched_groups = enriched_groups
          

          # Copper and Hubspot currently get handled differently
          # in order to avoid persistent rate limits.
          #
          ch = ConnectionHistory.create!(connection: connection )
          params = enrich_params_for(connection, ch)
          unless worker.in?([WORKERS[:copper], WORKERS[:hubspot]])
            worker.perform_at(deliver_at.to_f, params)
            next
          end

          if worker == WORKERS[:copper]
            params['users'] = dedupe_by_email(params['users'])
          end

          updates_per_job = UPDATES_PER_WORKER[integration]
          enqueue_high_volume_jobs(params, worker, updates_per_job)
        end
      end
    end

    def enqueue_high_volume_jobs(params, worker, updates_per_job)
      log("enqueue_high_volume_jobs score_id=#{score_id} users_count=#{params['users']&.count} groups_count=#{params['groups']&.count}", :info)
      params['users']&.each_slice(updates_per_job) do |users|
        next if worker == CopperWorker && previously_enqueued_this_period(users.first, 'user')
        #
        # Enqueue 1 new job per updates_per_job users at a time. No groups.
        #
        users_params = params.dup.tap do |param|
          param['users']  = users
          param['groups'] = []
        end
        worker.perform_async(users_params)
      end

      group_counter = 0
      params['groups']&.each_slice(updates_per_job) do |groups|
        next if worker == CopperWorker && previously_enqueued_this_period(groups.first, 'group')
        #
        # Enqueue 1 new job per updates_per_job groups at a time. No users.
        #
        groups_params = params.dup.tap do |param|
          param['groups'] = groups
          param['users']  = []
        end
        worker.perform_async(groups_params)
      end
    end

    private

    attr_accessor :integrations, :full, :score_id, :params

    def changes_only
      !full
    end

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

      def schedule_delivery_for(_integration)
        now
      end

      def already_scheduled?(integration)
        Sidekiq::ScheduledSet.new.find do |worker|
          worker.klass == WORKER[integration].to_s &&
            worker.args.first['score_id'].to_i == score_id.to_i
        end.present?
      end

      def already_ran?(deliver_at)
        deliver_at.hour < now.hour
      end
    end

    concerning :DownstreamWorkerParameterEnrichment do
      def all_users
        @all_users ||=
          @query.users(
            adoption_lookback: score.lookback,
            order_by: :id,
            profile_id: score.id,
            profile_only: true,
            score_changed: changes_only,
            lookback: score.lookback,
            trait_names: user_connection_traits,
            include: {
              activation_rate: true,
              adoption_rate_overall: true,
              adoption_rate_recent: true,
              email: true,
              group_id: true,
              id: true,
              last_seen: true,
              score: true,
              score_change: true,
              score_last_period: true,
              score_yesterday: true,
              segments: true,
              tracking_id: true,
              frequency: true,
              url: true
            }
          ).all.map do |user|
            user['traits'] = user
              .select{ |k| k.start_with?('user_trait_') }
              .transform_keys{ |k| k[11..-1] }
            user.reject{ |k| k.start_with?('user_trait_') }
          end
      end

      def all_groups
        @all_groups ||=
          @query.groups(
            adoption_lookback: score.lookback,
            order_by: :id,
            profile_id: score.id,
            profile_only: true,
            score_changed: changes_only,
            lookback: score.lookback,
            trait_names: group_connection_traits,
            include: {
              activation_rate: true,
              active_user_percentage: true,
              active_users: true,
              adoption_rate_overall: true,
              adoption_rate_recent: true,
              id: true,
              last_seen: true,
              name: true,
              score: true,
              score_change: true,
              score_last_period: true,
              score_yesterday: true,
              segments: true,
              total_users: true,
              tracking_id: true,
              user_groups: true,
              frequency_raw: true
            }
          ).all.map do |group|
            group['traits'] = group
              .select{ |k| k.start_with?('group_trait_') }
              .transform_keys{ |k| k[12..-1] }
            group.reject{ |k| k.start_with?('group_trait_') }
          end
      end

      def user_connection_traits
        @user_connection_traits ||=
          integrations.map do |integration|
            WORKER_USER_TRAITS[integration.to_sym] || []
          end.flatten
      end

      def group_connection_traits
        @group_connection_traits ||=
          integrations.map do |integration|
            traits = WORKER_GROUP_TRAITS[integration.to_sym] || []
          end.flatten
      end

      def enrich_with_segment_names(subjects)
        segment_names =
          score.segments.pluck(:id, :name).each_with_object({}) do |(id, name), memo|
            memo[id] = name
          end

        subjects.map do |subject|
          names =
            subject['segments'].to_s.split(',').map do |id|
              segment_names[id.to_i]
            end
          subject.merge('segments' => names)
        end
      end

      def parse_user_tracking_ids(groups)
        groups.map do |group|
          ids = group['user_tracking_ids'].to_s.split(',')
          group.merge('user_tracking_ids' => ids)
        end
      end

      def enrich_groups_with_frequency(groups)
        groups.map do |group|
          # frequency_change = @query.frequency_change(
          #   group_id: group['id'],
          #   profile_id: score.id,
          #   lookback: score.lookback
          # ).first || {}
          group.merge('frequency' => group['frequency_raw'])
          # group.merge('frequency' => frequency_change['days_active'])
        end
      end

      # The users query returns stringified frequency fraction (e.g.; 7/7)
      # so we must narrow it down to only the numerator to be inline with groups.
      def reformat_frequency(users)
        users.map do |user|
          user.merge('frequency' => user['frequency'].split('/')[0])
        end
      end

      # Papertrail logs show that the CopperWorker is running 6 to 8 times per 24 hours.
      # The cause is likely multiple lambda functions are triggering these refreshes. The
      # real fix is to rationalize the timing of those functions. However since those
      # lambdas serve additional integrations beyond Copper, for the interim we will
      # simply check if the Copper sync has already run within the desired period.
      #
      # If the job previously ran, skip the update. If not, run the job and update cache
      # with the current timestamp.
      #
      # We are performing this check at the user/group level (rather than the job level)
      # in the even the job crashes mid-cycle and gets retried by Sidekiq (i.e, in the
      # event that some users were updated in Copper while others were not).
      #
      def previously_enqueued_this_period(entity, entity_type)
        cache_key = "#{entity_type}:#{entity['id']}"
        last_sync = Time.at(Rails.cache.read(cache_key).to_i)
        now       = Time.now

        if now - last_sync > 10.hours
          Rails.cache.write(cache_key, now, expires_in: 1.day)
          false   # not enqueued this period
        else
          true    # already enqueued
        end
      end

      # For the Copper 2928 sync. In Sherlock, there can be multiple users
      # associated with a single email address. However in Copper 2928 the
      # email address is a unique ID and there is currently no way to track
      # this one-to-many relationship in the custom fields.
      #
      def dedupe_by_email(users)
        deduped_users = []
        copper_cache = Hash.new(0)
        users.each do |user|
          email = user['email']
          copper_cache[email] += 1
          log("dedupe_by_email email=#{email} count=#{copper_cache[email]}", :info)
          if copper_cache[email] < 2
            deduped_users << user
            log("dedupe_by_email deduped_users=#{deduped_users.count}", :info)
          end
        end
        deduped_users
      end

      def enriched_groups
        groups = parse_user_tracking_ids(all_groups)
        groups = enrich_with_segment_names(groups)
        enrich_groups_with_frequency(groups)
      end

      def enriched_users
        # FIXME: passing the full list of users and groups to downstream workers is silly, as these are passed
        #        through Redis as JSON. The lists might be huge. Each worker should instead select what it needs
        users = enrich_with_segment_names(all_users)
        reformat_frequency(users)
      end

      def shared_params(connection, connection_history)
        {
          connection_authorization_id: connection.connection_authorization_id,
          groups: @current_enriched_groups,
          product_id: product.id,
          score_id: score_id,
          score_name: score.name,
          users: @current_enriched_users,
          connection_history_id: connection_history.id
        }.with_indifferent_access
      end

      def slack_params_for(connection, connection_history)
        {
          config: connection.config,
          connection_authorization_id: connection.connection_authorization_id,
          score_id: score_id,
          connection_history_id: connection_history.id
        }
      end

      def enrich_params_for(connection, connection_history)
        case connection.integration.to_sym
        when :slack
          slack_params_for(connection, connection_history)
        else
          shared_params(connection, connection_history)
        end
      end
    end
  end
end
