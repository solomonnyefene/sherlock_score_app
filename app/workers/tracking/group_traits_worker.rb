module Tracking
  class GroupTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Benchmark::Worker

    sidekiq_options queue: 'background'

    MTU_LIMITS = {
      mycroft_monthly: 1_000,
      mycroft_annual: 1_000,
      watson_monthly: 2_500,
      watson_annual: 2_500,
      sherlock_monthly: 10_000,
      sherlock_annual: 10_000,
    }.freeze

    TRIAL_MTU_LIMIT = 1_000_000

    def perform
      Account.find_in_batches.each do |batch|
        batch.each do |account|
          subscription = account.subscription
          next unless subscription&.in_good_standing?

          # we have a 1..N relationship with accounts<=>products, but currently accounts
          # are allowed only one product
          product = account.products.first
          next unless product

          mtu = product.query { |query| query.misc.count_all_users_within_lookback(lookback: 30) }

          mtu_limit = if account.monthly_active_users_allowed
                        account.monthly_active_users_allowed
                      elsif subscription.stripe_plan_id.nil?
                        TRIAL_MTU_LIMIT
                      else
                        MTU_LIMITS[subscription.stripe_plan_id.to_sym]
                      end

          group_traits = {
            'MTUs' => mtu,
            'MTU Limit' => mtu_limit,
            'Active alerts' => product.alerts.live.count,
            'Active connections' => product.connection_authorizations.count
          }.merge(traits_for_connections(product.connection_authorizations))

          InternalSegmentTracker.group_requests(product.id, group_traits)

          InternalSegmentTracker.group_call(
            account.users.first&.email,
            # to further confuse things, in our Segment account, accounts/groups are
            # identified by their product ID...
            product.id,
            group_traits
          )
        end
      end
    end

    private

    def traits_for_connections(connections)
      integrations = connections.map(&:integration)
      Connection::CONNECTIONS.each_with_object({}) do |integration, hash|
        hash["Connection-#{integration.titleize}"] = integrations.include?(integration)
      end
    end
  end
end
