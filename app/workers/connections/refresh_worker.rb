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

    HIGH_VOLUME_JOBS = [
      CopperWorker,
      HubspotWorker
    ].freeze

    # Switch to toggle Copper Dev API endpoints
    ENABLE_COPPER_BULK_API = true

    # Number of records passed per downstream worker.
    #
    UPDATES_PER_WORKER = {
      CopperWorker: 1,    # only refrenced if ENABLE_COPPER_BULK_API == false
      HubspotWorker: 100  # Hubspot's batch API accepts 100 records per update.
    }.with_indifferent_access.freeze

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
          ch = ConnectionHistory.create!(connection: connection)
          params = enrich_params_for(connection, ch)
          if worker.in? HIGH_VOLUME_JOBS
            process_high_volume_jobs(params, worker)
            next
          end

          worker.perform_at(deliver_at.to_f, params)
        end
      end
    end

    private

      attr_accessor :integrations, :full, :score_id, :params

      def process_high_volume_jobs(params, worker)
        if worker == CopperWorker && ENABLE_COPPER_BULK_API
          enqueue_copper_workers(params)
        else
          enqueue_high_volume_jobs(params, worker, UPDATES_PER_WORKER[worker.name.demodulize])
        end
      end

      # For the CopperWorker we only want to pass a single entity_type per job execution,
      # to ensure that each worker is calling Copper's Bulk API with maximum number of
      # records that can be sent (to improve efficiency and reduce queue sizes on Sidekiq).
      #
      # This also simplifies the scheduling of retries for failed API requests.
      #
      # The downstream job doesn't know which entity it will get, so we need to pass
      # an empty set for the other entity_types not being refreshed.
      #
      def enqueue_copper_workers(params)
        copper_sync = Providers::Copper::Helper.new(params)
        copper_sync.filter_entities_for_sync!

        collections = [
          copper_sync.leads,
          copper_sync.persons,
          copper_sync.groups
        ]

        collections.each_with_index do |collection, index|
          entity_type = Providers::Copper::Helper.entity_types(index)
          num_updates = Providers::Copper::Helper.updates_per_entity(entity_type)

          collection.each_slice(num_updates) do |entities|
            return if copper_sync.previously_enqueued_this_period?(entities, entity_type)

            job_params = copper_sync.params.dup.tap do |param|
              param["entities"]    = entities
              param["entity_type"] = entity_type
              param["users"]       = []
              param["groups"]      = []
            end

            CopperWorker.perform_async(job_params)
          end
        end

        log("enqueue_copper_worker score_id=#{score_id} users_count=#{params['users']&.count} leads_count=#{params['leads']&.count} groups_count=#{params['groups']&.count} ", :info)
      end

      def enqueue_high_volume_jobs(params, worker, num_records)
        log("enqueue_high_volume_jobs score_id=#{score_id} users_count=#{params['users']&.count} groups_count=#{params['groups']&.count} num_records=#{num_records} worker=#{worker}", :info)

        collections = [
          params["users"],
          params["groups"]
        ]

        collections.each_with_index do |collection, index|
          next if collection.blank?

          entity_type = index.zero? ? "user" : "group"
          collection&.each_slice(num_records) do |entities|
            next if worker == CopperWorker && previously_enqueued_this_period(entities.first, entity_type)
            #
            # Enqueue 1 new job per num_records Users XOR Groups at a time.
            #
            job_params = params.dup.tap do |param|
              param["users"]  = entity_type == "user"  ? entities : []
              param["groups"] = entity_type == "group" ? entities : []
            end

            worker.perform_async(job_params)
          end
        end
      end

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
              worker.args.first["score_id"].to_i == score_id.to_i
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
              user["traits"] = user
                .select { |k| k.start_with?("user_trait_") }
                .transform_keys { |k| k[11..-1] }
              user.reject { |k| k.start_with?("user_trait_") }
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
              group["traits"] = group
                .select { |k| k.start_with?("group_trait_") }
                .transform_keys { |k| k[12..-1] }
              group.reject { |k| k.start_with?("group_trait_") }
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
              subject["segments"].to_s.split(",").map do |id|
                segment_names[id.to_i]
              end
            subject.merge("segments" => names)
          end
        end

        def parse_user_tracking_ids(groups)
          groups.map do |group|
            ids = group["user_tracking_ids"].to_s.split(",")
            group.merge("user_tracking_ids" => ids)
          end
        end
        def enrich_groups_with_most_active_user(groups)
          groups.map do |group|
            result = @query.groups(
              profile_id: score.id,
              profile_only: true,
              group_id: group["id"],
              include: {
               id: true,
                most_engaged_user_name: true,
              }
            ).first
            group.merge("most_engaged_user_name" => result["most_engaged_user_name"])

          end
        end
        def enrich_groups_with_frequency(groups)
          groups.map do |group|
            # frequency_change = @query.frequency_change(
            #   group_id: group['id'],
            #   profile_id: score.id,
            #   lookback: score.lookback
            # ).first || {}
            group.merge("frequency" => group["frequency_raw"])
            # group.merge('frequency' => frequency_change['days_active'])
          end
        end

        # The users query returns stringified frequency fraction (e.g.; 7/7)
        # so we must narrow it down to only the numerator to be inline with groups.
        def reformat_frequency(users)
          users.map do |user|
            user.merge("frequency" => user["frequency"].split("/")[0])
          end
        end

        def enriched_groups
          groups = parse_user_tracking_ids(all_groups)
          groups = enrich_groups_with_most_active_user(groups)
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
