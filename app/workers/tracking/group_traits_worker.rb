module Tracking
  # Public: Summarizes metadata about our customer accounts and sends it
  #         to Sherlock's Segment account.
  class GroupTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: "background"

    def perform
      Account.active.find_in_batches.each do |batch|
        batch.each do |account|
          subscription = account.subscription
          next unless subscription&.in_good_standing?

          # we have a 1..N relationship with accounts<=>products, but currently accounts
          # are allowed only one product
          product = account.products.first
          next unless product

          mtu = product.query { |query| query.misc.count_all_users_within_lookback(lookback: 30) }

          group_traits = {
            "MTUs" => mtu,
            "MTU Limit" => account.account_limit.mtu * 100,
            "Active alerts" => product.alerts.live.count,
            "Active connections" => product.connection_authorizations.count
          }.merge(traits_for_connections(product.connection_authorizations))

          InternalSegmentTracker.group_requests(product.id, group_traits)

          InternalSegmentTracker.group_call(
            account.users.first&.email,
            # to further confuse things, in our Segment account, accounts/groups are
            # identified by their product ID...
            product.id,
            group_traits
          )

          update_stripe(account, mtu)
        end
      end
    end

    private

      def traits_for_connections(connections)
        integrations = connections.map(&:integration)
        Connection::VALID_INTEGRATIONS.each_with_object({}) do |integration, hash|
          hash["Connection-#{integration.titleize}"] = integrations.include?(integration)
        end
      end

      def update_stripe(account, mtu)
        begin
          mau_subscription = account
            .subscription
            .subscription_items
            .where("stripe_plan_id LIKE ?", "%mau%")
            .last
          return unless mau_subscription
          Stripe::SubscriptionItem.update(
            mau_subscription.stripe_id,
            quantity: mtu / 100
          )
        rescue => err
          logger.error("failed to update stripe subscription '#{mau_subscription.stripe_id}' for account #{account.id}: #{err}")
        end
      end
  end
end
