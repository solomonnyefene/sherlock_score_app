module Alerts
  class SlackDailySummaryFormatter < SlackFormatter
    def format_messages(subjects)
      return [] if subjects.empty?

      # TODO: format one message for all subjects
      raise NotImplementedError
    end
  end
end
