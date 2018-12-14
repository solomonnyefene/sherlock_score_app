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
class ReceivedDataWorker
  include Sidekiq::Worker

  def perform
    Accounts.where(received_data: false).each do |account|
      next unless account.products.to_a.any?(&:has_data?)

      user_emails = account.users.select(:email).map(&:email)
      SegmentTracker.received_data(user_emails)

      account.update(received_data: true, integrated_segment: true)
    end
  end
end
