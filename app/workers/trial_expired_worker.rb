# The TrialExpiredWorker checks whether an account
# had its trial expired the day before.
#
class TrialExpiredWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'background'

  def perform
    Subscription.where(%[
      DATE(subscriptions.trial_end) = DATE(DATE_SUB(NOW(), INTERVAL 1 DAY))
    ]).each do |subscription|
      next unless subscription&.account&.users&.any?

      SegmentTracker.trial_expired(subscription.account.users.pluck(:email))
    end
  end
end
