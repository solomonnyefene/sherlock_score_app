# This class is responsible for finding users/groups to be included in
# a daily summary alert.
#
# Unlike realtime alerts, where we'd want to find users/groups that triggered
# an alert since the past run, the daily alerts summarize users/groups that
# triggered the alert *yesterday* (in the customer's timezone). The summary
# should be delivered around 9am each day.
#
# See the alerts refresher for an overview of how the `alerts_history` table
# is maintained.
#
module Alerts
  class DailyFrequency < RealtimeFrequency
    DELIVER_AFTER_HOUR = 9 # am

    # this is to handle the fact that we only have _ranges_ over which we know a subject
    # entered or exited, where the range size is ~equal to the alerts refresh interval. Alerts
    # aren't refreshed exactly on the hour at midnight so add some leeway to the end of the
    # daily range to account for this
    LEEWAY = 5.minutes

    def initialize(alert, connection, now)
      super

      @timezone = ActiveSupport::TimeZone.new(@alert.product.timezone)
      @now = in_timezone(@now)
    end

    def deliver?
      @now.hour >= DELIVER_AFTER_HOUR && !delivered_today? && !created_today?
    end

    protected

    def bounding_timestamps
      [
        @now.yesterday.beginning_of_day,
        @now.beginning_of_day + LEEWAY
      ]
    end

    private

    def delivered_today?
      in_timezone(@alert.delivered_at) >= @now.beginning_of_day
    end

    def created_today?
      in_timezone(@alert.created_at) >= @now.beginning_of_day
    end

    def in_timezone(datetime)
      @timezone.at(datetime.to_i)
    end
  end
end
