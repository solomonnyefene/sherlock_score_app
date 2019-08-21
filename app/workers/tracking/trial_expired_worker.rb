# The TrialExpiredWorker checks whether an account
# had its trial expired the day before.
#
module Tracking
  class TrialExpiredWorker
    include Sidekiq::Worker
    include Sidekiq::Benchmark::Worker

    sidekiq_options queue: 'background'

    def perform
      Subscription.where(%[
        DATE(subscriptions.trial_end) = DATE(DATE_SUB(NOW(), INTERVAL 1 DAY))
      ]).each do |subscription|
        next unless subscription&.account&.users&.any?

        account = subscription.account
        account_name = User.owner_of_account(account.id).company

        InternalSegmentTracker.trial_expired(account.users.pluck(:email))
        InternalSegmentTracker.group_call(
          account.users.first.email,
          account.products.first.id,
          expired_trial_group_traits(account_name, subscription.current_status)
        )
      end
    end

    private

    def expired_trial_group_traits(account_name, subscription_status)
      {
        'Account Name' => account_name,
        'Account Status' => subscription_status
      }
    end
  end
end
