module Alerts
  class SlackRealtimeFormatter < SlackFormatter
    def format_messages(subjects)
      subjects.map do |subject|
        # TODO: format a message for each subject
        raise NotImplementedError
      end
    end
  end
end
