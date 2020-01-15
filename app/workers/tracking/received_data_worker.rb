# The ReceivedDataWorker checks whether each account has received data.
#
# If an account has received data:
# - we track a "Received Data" event via Segment for each user in the account
# - we update flags in the accounts table:
#   - received_data, so that we don't check this account again
#   - integrated_segment, since we know that the user must have setup Segment properly
#
# We only check accounts with received_data = false (the default), so that the
# "Received Data" event is sent once (per user in the account).
#
module Tracking
  class ReceivedDataWorker
    include Sidekiq::Worker
    include Sidekiq::Benchmark::Worker

    sidekiq_options queue: 'background'

    def perform
      Account.active.no_data.each do |account|
        next unless account.products.to_a.any?(&:has_data?)

        InternalSegmentTracker.received_data(account.users.pluck(:email))

        account.update(
          integrated_segment: true,
          received_data: true,
          received_data_at: Time.now
        )
      end
    end
  end
end
