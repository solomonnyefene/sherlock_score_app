module Alerts
  class SlackFormatter
    def initialize(alert, app_root)
      @alert = alert
      @app_root = app_root
    end

    def format_messages(subjects)
      case @alert.frequency
      when 'realtime'
        format_realtime_messages(subjects)
      when 'daily'
        format_daily_message(subjects)
      else
        raise "unsupported alert frequency: #{@alert.frequency}"
      end
    end

    private

    def format_realtime_messages(subjects)
      case @alert.type
      when 'segment'
        segment = @alert.segment

        subjects.map do |subject|
          {
            text: "#{subject_link(subject)} entered #{segment.scope} segment *#{segment.name}*"
          }
        end
      else
        raise "unsupported alert type: #{@alert.type}"
      end
    end

    def format_daily_message(subjects)
      raise NotImplementedError
    end

    def subject_link(subject)
      url = "#{@app_root}/scores/#{@alert.score_id}/#{@alert.scope}s/#{subject[:id]}"

      name = subject[:name]
      email = subject[:email]

      display_name = if !name&.empty?
                       name
                     elsif !email&.empty?
                       email
                     else
                       subject[:tracking_id]
                     end

      "<#{url}|#{display_name}>"
    end
  end
end
