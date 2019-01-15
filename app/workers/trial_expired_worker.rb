# The TrialExpiredWorker checks whether an account
# had its trial expired the day before.
#
class TrialExpiredWorker
  include Sidekiq::Worker

  def perform
    Subscription.where(%[
      subscriptions.trial_end > TIMESTAMP 'yesterday'
      AND subscriptions.trial_end < TIMESTAMP 'today'
    ]).each do |subscription|
      next unless !subscription&.account&.users&.any?

      SegmentTracker.trail_expired(subscription.account.users.pluck(:email))
    end
  end
end
