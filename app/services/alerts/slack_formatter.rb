module Alerts
  class SlackFormatter
    def initialize(alert, app_root)
      @alert = alert
      @app_root = app_root

      @segment = alert.segment
    end

    def format_messages(subjects)
      return [] if subjects.empty?

      send "format_#{@alert.frequency}_#{@alert.type}", subjects
    rescue NoMethodError
      raise NotImplementedError, "can't format message(s) for type=#{@alert.type} frequency=#{@alert.frequency}"
    end

    private

    def format_realtime_segment(subjects)
      subjects.map do |subject|
        {
          text: "#{subject_link(subject)} entered segment *#{@segment.name}*",
          attachments: [
            @segment.scope == 'user' ? user_attachment(subject) : account_attachment(subject)
          ]
        }
      end
    end

    def format_daily_segment(subjects)
      [
        {
          text: "#{subjects.length} #{@segment.scope.pluralize(subjects.length)} entered segment *#{@segment.name}*",
          attachments: [subject_list_attachment(subjects)]
        }
      ]
    end

    concerning :SlackMessageFormatting do
      def user_attachment(subject)
        lines = ["*User score:* #{score(subject[:score])} #{score_change(subject[:score_change])}"]

        if subject[:email]
          lines << "*Email address:* #{subject[:email]}"
        end

        if subject[:group_name] && subject[:group_id]
          url = "#{@app_root}/scores/#{@alert.score_id}/accounts/#{subject[:group_id]}"
          lines << "*Account name:* <#{url}|#{subject[:group_name]}>"
        end

        attachment(lines)
      end

      def account_attachment(subject)
        lines = ["*Account score:* #{score(subject[:score])} #{score_change(subject[:score_change])}"]

        if subject[:active_users]
          lines << "*Active users:* #{subject[:active_users]}"
        end

        if subject[:total_users]
          lines << "*Total users:* #{subject[:total_users]}"
        end

        attachment(lines)
      end

      def subject_list_attachment(subjects)
        attachment(subjects.map(&method(:subject_link)))
      end

      def score(value)
        (value.to_f * 100).round(1)
      end

      def score_change(value)
        "(#{value.to_f > 0 ? '+' : ''}#{score(value)})"
      end

      def attachment(lines)
        {
          fallback: 'Upgrade your Slack client to use messages like these.',
          color: '#3686E6',
          text: lines.join("\n"),
          mrkdwn: true,
          mrkdwn_in: %w[text],
        }
      end

      def subject_link(subject)
        url = "#{@app_root}/scores/#{@alert.score_id}/#{@alert.scope}s/#{subject[:id]}"

        "<#{url}|#{display_name(subject)}>"
      end

      def display_name(subject)
        name = subject[:name]
        email = subject[:email]

        if name.present?
          name
        elsif email.present?
          email
        else
          subject[:tracking_id]
        end
      end
    end
  end
end
