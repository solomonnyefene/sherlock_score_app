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

    def initialize(alert, connection, end_time, start_time = nil)
      super

      @timezone = ActiveSupport::TimeZone.new(@alert.product.timezone)
      self.end_time_in_zone = in_timezone(end_time)
      self.end_time = end_time_in_zone.beginning_of_day + LEEWAY
      self.start_time = start_time || end_time_in_zone.yesterday.beginning_of_day
    end

    def deliver?
      end_time_in_zone.hour >= DELIVER_AFTER_HOUR && !delivered_today? && !created_today?
    end

    def status
      TargetExecution.SCHEDULED
    end

    private

      attr_accessor :end_time_in_zone

      def delivered_today?
        in_timezone(@alert.delivered_at) >= end_time_in_zone.beginning_of_day
      end

      def created_today?
        in_timezone(@alert.created_at) >= end_time_in_zone.beginning_of_day
      end

      def in_timezone(datetime)
        @timezone.at(datetime.to_i)
      end
  end
end
